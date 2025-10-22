import type { ClickUpCreateTaskRequest, ClickUpCustomField, ClickUpTask } from '../types/index';
import { CLICKUP_FIELD_NAMES, CLICKUP_SUBSCRIPTION_VALUES, CLICKUP_UNSUBSCRIBE_REASONS } from '../types/index';
import { fetchWithTimeout } from '../utils/fetch';

const CLICKUP_API_BASE = 'https://api.clickup.com/api/v2';
const CLICKUP_TOKEN = process.env.CLICKUP_PERSONAL_API_TOKEN;

if (!CLICKUP_TOKEN) {
  throw new Error('CLICKUP_PERSONAL_API_TOKEN environment variable is required');
}

const getHeaders = () => ({
  'Authorization': CLICKUP_TOKEN,
  'Content-Type': 'application/json',
  'Connection': 'keep-alive',
  'Keep-Alive': 'timeout=5, max=1000',
});

const findCustomField = (fields: ClickUpCustomField[], fieldName: string): ClickUpCustomField | undefined => {
  return fields.find((field) => field.name === fieldName);
};

export class ClickUpService {
  private leadsListId: string;
  private fieldCache: ClickUpCustomField[] | null = null;
  private taskCache: Map<string, ClickUpTask> = new Map();

  constructor(leadsListId: string) {
    this.leadsListId = leadsListId;
  }

  private async getFieldMetadata(): Promise<ClickUpCustomField[]> {
    if (this.fieldCache) {
      return this.fieldCache;
    }

    const fieldsResponse = await fetchWithTimeout(
      `${CLICKUP_API_BASE}/list/${this.leadsListId}/field`,
      {
        headers: getHeaders(),
      },
      3000
    );

    if (!fieldsResponse.ok) {
      throw new Error(`Failed to fetch list fields: ${fieldsResponse.status} ${fieldsResponse.statusText}`);
    }

    const fieldsData = await fieldsResponse.json();

    // Extract custom fields from the response
    this.fieldCache = fieldsData.fields || [];
    return this.fieldCache!;
  }

  /**
   * Find a lead by email address
   */
  async findLeadByEmail(email: string): Promise<ClickUpTask | null> {
    return this.findLeadByEmailFallback(email);
  }

  /**
   * Optimized fallback method to find lead by email
   */
  private async findLeadByEmailFallback(email: string): Promise<ClickUpTask | null> {
    try {
      const response = await fetchWithTimeout(
        `${CLICKUP_API_BASE}/list/${this.leadsListId}/task?include_closed=true&page=0&order_by=created&reverse=true&limit=50`,
        {
          headers: getHeaders(),
        },
        3000
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`ClickUp API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      const tasks = data.tasks || [];

      tasks.forEach((task: ClickUpTask) => {
        if (task.id) {
          this.taskCache.set(task.id, task);
        }
      });

      for (const task of tasks) {
        if (task.custom_fields) {
          const emailField =
            findCustomField(task.custom_fields, 'email') || findCustomField(task.custom_fields, 'Email');
          if (emailField && emailField.value === email) {
            return task;
          }
        }
      }

      return null;
    } catch (error) {
      console.error('Error in fallback search:', error);
      throw error;
    }
  }

  /**
   * Create a new lead using cached field data
   */
  async createLead(email: string, additionalData: Partial<ClickUpCreateTaskRequest> = {}): Promise<ClickUpTask> {
    try {
      const availableFields = await this.getFieldMetadata();

      const emailField = availableFields.find(
        (field) =>
          field.name === 'Email' ||
          field.name === 'email' ||
          field.name === 'Email Address' ||
          field.name === 'email_address'
      );

      if (!emailField) {
        throw new Error(
          'Email field not found in the list. Available fields: ' + availableFields.map((f) => f.name).join(', ')
        );
      }

      const taskData: ClickUpCreateTaskRequest = {
        name: `Lead: ${email}`,
        custom_fields: [
          {
            id: emailField.id,
            name: emailField.name,
            value: email,
          },
        ],
        ...additionalData,
      };

      const response = await fetchWithTimeout(
        `${CLICKUP_API_BASE}/list/${this.leadsListId}/task`,
        {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(taskData),
        },
        3000
      );

      if (!response.ok) {
        throw new Error(`ClickUp API error: ${response.status} ${response.statusText}`);
      }

      const newTask = await response.json();

      if (newTask.id) {
        this.taskCache.set(newTask.id, newTask);
      }

      return newTask;
    } catch (error) {
      console.error('Error creating lead:', error);
      throw error;
    }
  }

  /**
   * Update lead fields with batch processing
   */
  async updateLeadFields(
    leadId: string,
    fields: Record<string, string | number | boolean | null>
  ): Promise<ClickUpTask> {
    try {
      const availableFields = await this.getFieldMetadata();

      const customFields: ClickUpCustomField[] = [];

      for (const [fieldName, value] of Object.entries(fields)) {
        const existingField = findCustomField(availableFields, fieldName);
        if (existingField) {
          customFields.push({
            id: existingField.id,
            name: fieldName,
            value,
          });
        } else {
          console.warn(`Field not found: "${fieldName}"`);
        }
      }

      if (customFields.length === 0) {
        throw new Error('No matching custom fields found to update');
      }

      const updatePromises = customFields.map(async (customField) => {
        const fieldUpdateData = {
          value: customField.value,
        };

        const response = await fetchWithTimeout(`${CLICKUP_API_BASE}/task/${leadId}/field/${customField.id}`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(fieldUpdateData),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `Error updating field ${customField.name}: ${response.status} ${response.statusText} - ${errorText}`
          );
        }

        return customField;
      });

      await Promise.all(updatePromises);

      const cachedTask = this.taskCache.get(leadId);
      if (!cachedTask) {
        throw new Error('Failed to retrieve updated task');
      }
      return cachedTask;
    } catch (error) {
      console.error('Error updating lead fields:', error);
      throw error;
    }
  }

  /**
   * Subscribe a lead to newsletter
   */
  async subscribeLead(email: string, listId?: string): Promise<ClickUpTask> {
    try {
      let lead: ClickUpTask | null = null;

      try {
        lead = await this.findLeadByEmail(email);
      } catch (searchError) {
        // !IMPORTANT: If search fails, we'll create a new lead
      }

      if (!lead) {
        // !IMPORTANT: Create new lead if doesn't exist
        lead = await this.createLead(email);
      }

      const subscriptionValue =
        listId === '4' ? CLICKUP_SUBSCRIPTION_VALUES.SUBSCRIBER : CLICKUP_SUBSCRIPTION_VALUES.SUBSCRIBER_SALES;

      const currentSubscription = lead.custom_fields?.find(
        (field) => field.name === CLICKUP_FIELD_NAMES.EMAIL_SUBSCRIPTION
      );

      if (currentSubscription?.value === subscriptionValue) {
        return lead;
      }

      const fields = {
        [CLICKUP_FIELD_NAMES.EMAIL_SUBSCRIPTION]: subscriptionValue,
        [CLICKUP_FIELD_NAMES.SUBSCRIBED_AT]: Math.floor(Date.now() / 1000) * 1000,
        [CLICKUP_FIELD_NAMES.UNSUBSCRIBE_AT]: null,
        [CLICKUP_FIELD_NAMES.UNSUBSCRIBE_REASON]: null,
      };

      return await this.updateLeadFields(lead.id, fields);
    } catch (error) {
      console.error('Error in subscribeLead:', error);
      throw error;
    }
  }

  /**
   * Unsubscribe a lead from newsletter
   */
  async unsubscribeLead(email: string, reason: string, listId?: string): Promise<ClickUpTask> {
    try {
      let lead: ClickUpTask | null = null;

      try {
        lead = await this.findLeadByEmail(email);
      } catch (searchError) {
        // !IMPORTANT: If search fails, we'll create a new lead
      }

      if (!lead) {
        // !IMPORTANT: Create new lead if doesn't exist
        lead = await this.createLead(email);
      }

      const unsubscriptionValue =
        listId === '4' ? CLICKUP_SUBSCRIPTION_VALUES.UNSUBSCRIBER : CLICKUP_SUBSCRIPTION_VALUES.UNSUBSCRIBER_SALES;

      const currentSubscription = lead.custom_fields?.find(
        (field) => field.name === CLICKUP_FIELD_NAMES.EMAIL_SUBSCRIPTION
      );

      if (currentSubscription?.value === unsubscriptionValue) {
        return lead;
      }

      const fields = {
        [CLICKUP_FIELD_NAMES.EMAIL_SUBSCRIPTION]: unsubscriptionValue,
        [CLICKUP_FIELD_NAMES.UNSUBSCRIBE_AT]: Date.now().toString(),
        [CLICKUP_FIELD_NAMES.UNSUBSCRIBE_REASON]:
          CLICKUP_UNSUBSCRIBE_REASONS[reason as keyof typeof CLICKUP_UNSUBSCRIBE_REASONS] || reason,
      };

      return await this.updateLeadFields(lead.id, fields);
    } catch (error) {
      console.error('Error in unsubscribeLead:', error);
      throw error;
    }
  }
}

/**
 * Get all teams (spaces) from ClickUp
 */
export async function getAllTeams(): Promise<any[]> {
  try {
    const response = await fetchWithTimeout(
      `${CLICKUP_API_BASE}/team`,
      {
        headers: getHeaders(),
      },
      5000
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch teams: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.teams || [];
  } catch (error) {
    console.error('Error fetching teams:', error);
    throw error;
  }
}

/**
 * Get all spaces for a specific team
 */
export async function getTeamSpaces(teamId: string): Promise<any[]> {
  try {
    const response = await fetchWithTimeout(
      `${CLICKUP_API_BASE}/team/${teamId}/space`,
      {
        headers: getHeaders(),
      },
      5000
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch spaces for team ${teamId}: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.spaces || [];
  } catch (error) {
    console.error('Error fetching spaces:', error);
    throw error;
  }
}

/**
 * Get all lists for a specific space
 */
export async function getSpaceLists(spaceId: string): Promise<any[]> {
  try {
    const response = await fetchWithTimeout(
      `${CLICKUP_API_BASE}/space/${spaceId}/list`,
      {
        headers: getHeaders(),
      },
      5000
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch lists for space ${spaceId}: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.lists || [];
  } catch (error) {
    console.error('Error fetching lists:', error);
    throw error;
  }
}

/**
 * Get all teams, spaces, and lists in a hierarchical structure
 */
export async function getAllClickUpData(): Promise<{
  teams: Array<{
    id: string;
    name: string;
    spaces: Array<{
      id: string;
      name: string;
      lists: Array<{
        id: string;
        name: string;
      }>;
    }>;
  }>;
}> {
  try {
    const teams = await getAllTeams();
    const result = [];

    for (const team of teams) {
      const spaces = await getTeamSpaces(team.id);
      const spacesWithLists = [];

      for (const space of spaces) {
        const lists = await getSpaceLists(space.id);
        spacesWithLists.push({
          id: space.id,
          name: space.name,
          lists: lists.map((list) => ({
            id: list.id,
            name: list.name,
          })),
        });
      }

      result.push({
        id: team.id,
        name: team.name,
        spaces: spacesWithLists,
      });
    }

    return { teams: result };
  } catch (error) {
    console.error('Error fetching all ClickUp data:', error);
    throw error;
  }
}

/**
 * Get all custom fields for a specific list
 */
export async function getListFields(listId: string): Promise<any[]> {
  try {
    const response = await fetchWithTimeout(
      `${CLICKUP_API_BASE}/list/${listId}/field`,
      {
        headers: getHeaders(),
      },
      5000
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch fields for list ${listId}: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.fields || [];
  } catch (error) {
    console.error('Error fetching list fields:', error);
    throw error;
  }
}

/**
 * Get all custom fields for all lists in a space
 */
export async function getSpaceFields(spaceId: string): Promise<{
  spaceId: string;
  spaceName: string;
  lists: Array<{
    id: string;
    name: string;
    fields: any[];
  }>;
}> {
  try {
    const lists = await getSpaceLists(spaceId);
    const listsWithFields = [];

    for (const list of lists) {
      const fields = await getListFields(list.id);
      listsWithFields.push({
        id: list.id,
        name: list.name,
        fields: fields,
      });
    }

    // Get space name
    const spaces = await getAllTeams();
    let spaceName = 'Unknown Space';
    for (const team of spaces) {
      const teamSpaces = await getTeamSpaces(team.id);
      const foundSpace = teamSpaces.find((s) => s.id === spaceId);
      if (foundSpace) {
        spaceName = foundSpace.name;
        break;
      }
    }

    return {
      spaceId,
      spaceName,
      lists: listsWithFields,
    };
  } catch (error) {
    console.error('Error fetching space fields:', error);
    throw error;
  }
}

/**
 * Get all custom fields for all lists in all spaces
 */
export async function getAllClickUpFields(): Promise<{
  teams: Array<{
    id: string;
    name: string;
    spaces: Array<{
      id: string;
      name: string;
      lists: Array<{
        id: string;
        name: string;
        fields: any[];
      }>;
    }>;
  }>;
}> {
  try {
    const teams = await getAllTeams();
    const result = [];

    for (const team of teams) {
      const spaces = await getTeamSpaces(team.id);
      const spacesWithFields = [];

      for (const space of spaces) {
        const lists = await getSpaceLists(space.id);
        const listsWithFields = [];

        for (const list of lists) {
          const fields = await getListFields(list.id);
          listsWithFields.push({
            id: list.id,
            name: list.name,
            fields: fields,
          });
        }

        spacesWithFields.push({
          id: space.id,
          name: space.name,
          lists: listsWithFields,
        });
      }

      result.push({
        id: team.id,
        name: team.name,
        spaces: spacesWithFields,
      });
    }

    return { teams: result };
  } catch (error) {
    console.error('Error fetching all ClickUp fields:', error);
    throw error;
  }
}

/**
 * Get custom fields and dropdown options for a specific list
 */
export async function getListFieldsAndOptions(listId: string): Promise<{
  listId: string;
  listName: string;
  fields: Array<{
    id: string;
    name: string;
    type: string;
    options?: Array<{
      id: string;
      name: string;
    }>;
  }>;
}> {
  try {
    // Get list details first
    const listResponse = await fetchWithTimeout(
      `${CLICKUP_API_BASE}/list/${listId}`,
      {
        headers: getHeaders(),
      },
      5000
    );

    if (!listResponse.ok) {
      throw new Error(`Failed to fetch list details: ${listResponse.status} ${listResponse.statusText}`);
    }

    const listData = await listResponse.json();
    const listName = listData.name || 'Unknown List';

    // Get fields for the list
    const fields = await getListFields(listId);

    return {
      listId,
      listName,
      fields: fields.map((field) => ({
        id: field.id,
        name: field.name,
        type: field.type,
        options:
          field.type === 'drop_down' && field.type_config?.options
            ? field.type_config.options.map((option: any) => ({
                id: option.id,
                name: option.name,
              }))
            : undefined,
      })),
    };
  } catch (error) {
    console.error('Error fetching list fields and options:', error);
    throw error;
  }
}

export const createClickUpService = (leadsListId: string) => {
  return new ClickUpService(leadsListId);
};
