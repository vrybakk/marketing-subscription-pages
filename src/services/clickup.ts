import type { ClickUpCreateTaskRequest, ClickUpCustomField, ClickUpTask } from '../types/index.js';
import { CLICKUP_FIELD_NAMES, CLICKUP_SUBSCRIPTION_VALUES, CLICKUP_UNSUBSCRIBE_REASONS } from '../types/index.js';
import { fetchWithTimeout } from '../utils/fetch.js';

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
          console.warn(
            `❌ Field not found: "${fieldName}". Available fields:`,
            availableFields.map((f) => `"${f.name}"`)
          );
        }
      }

      if (customFields.length === 0) {
        throw new Error('No matching custom fields found to update');
      }

      try {
        const batchUpdateData = {
          custom_fields: customFields.map((field) => ({
            id: field.id,
            value: field.value,
          })),
        };

        const batchResponse = await fetchWithTimeout(`${CLICKUP_API_BASE}/task/${leadId}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(batchUpdateData),
        });

        if (batchResponse.ok) {
          const cachedTask = this.taskCache.get(leadId);
          if (cachedTask) {
            customFields.forEach((field) => {
              const existingField = cachedTask.custom_fields?.find((f) => f.id === field.id);
              if (existingField) {
                existingField.value = field.value;
              }
            });
          }
        } else {
          throw new Error(`Batch update failed: ${batchResponse.status}`);
        }
      } catch (batchError) {
        console.warn('Batch update failed, falling back to individual updates:', batchError);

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
      }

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
  async subscribeLead(email: string): Promise<ClickUpTask> {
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

      const currentSubscription = lead.custom_fields?.find(
        (field) => field.name === CLICKUP_FIELD_NAMES.EMAIL_SUBSCRIPTION
      );

      if (currentSubscription?.value === CLICKUP_SUBSCRIPTION_VALUES.SUBSCRIBER) {
        return lead;
      }

      const fields = {
        [CLICKUP_FIELD_NAMES.EMAIL_SUBSCRIPTION]: CLICKUP_SUBSCRIPTION_VALUES.SUBSCRIBER,
        [CLICKUP_FIELD_NAMES.SUBSCRIBED_AT]: Date.now().toString(),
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
  async unsubscribeLead(email: string, reason: string): Promise<ClickUpTask> {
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

      const currentSubscription = lead.custom_fields?.find(
        (field) => field.name === CLICKUP_FIELD_NAMES.EMAIL_SUBSCRIPTION
      );

      if (currentSubscription?.value === CLICKUP_SUBSCRIPTION_VALUES.UNSUBSCRIBER) {
        return lead;
      }

      const fields = {
        [CLICKUP_FIELD_NAMES.EMAIL_SUBSCRIPTION]: CLICKUP_SUBSCRIPTION_VALUES.UNSUBSCRIBER,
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

export const createClickUpService = (leadsListId: string) => {
  return new ClickUpService(leadsListId);
};
