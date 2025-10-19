import type { ClickUpCreateTaskRequest, ClickUpCustomField, ClickUpTask } from '../types/index.js';
import { CLICKUP_FIELD_NAMES, CLICKUP_SUBSCRIPTION_VALUES, CLICKUP_UNSUBSCRIBE_REASONS } from '../types/index.js';

interface ClickUpField {
  id: string;
  name: string;
  type: string;
}

const CLICKUP_API_BASE = 'https://api.clickup.com/api/v2';
const CLICKUP_TOKEN = process.env.CLICKUP_PERSONAL_API_TOKEN;

if (!CLICKUP_TOKEN) {
  throw new Error('CLICKUP_PERSONAL_API_TOKEN environment variable is required');
}

// ClickUp API headers
const getHeaders = () => ({
  'Authorization': CLICKUP_TOKEN,
  'Content-Type': 'application/json',
});

// Helper function to find custom field by name
const findCustomField = (fields: ClickUpCustomField[], fieldName: string): ClickUpCustomField | undefined => {
  return fields.find((field) => field.name === fieldName);
};

export class ClickUpService {
  private teamId: string;
  private leadsListId: string;

  constructor(teamId: string, leadsListId: string) {
    this.teamId = teamId;
    this.leadsListId = leadsListId;
  }

  /**
   * Find a lead by email address
   */
  async findLeadByEmail(email: string): Promise<ClickUpTask | null> {
    try {
      // First, get all tasks from the specific list
      const response = await fetch(`${CLICKUP_API_BASE}/list/${this.leadsListId}/task?include_closed=true`, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`ClickUp API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      const tasks = data.tasks || [];

      // Find task with matching email in custom fields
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
      console.error('Error finding lead by email:', error);
      throw error;
    }
  }

  /**
   * Create a new lead
   */
  async createLead(email: string, additionalData: Partial<ClickUpCreateTaskRequest> = {}): Promise<ClickUpTask> {
    try {
      // Get custom fields from the list
      const fieldsResponse = await fetch(`${CLICKUP_API_BASE}/list/${this.leadsListId}/field`, {
        headers: getHeaders(),
      });

      if (!fieldsResponse.ok) {
        throw new Error(`ClickUp API error: ${fieldsResponse.status} ${fieldsResponse.statusText}`);
      }

      const fieldsData = await fieldsResponse.json();

      // Look for email field with various possible names
      const emailField = fieldsData.fields?.find(
        (field: ClickUpField) =>
          field.name === 'Email' ||
          field.name === 'email' ||
          field.name === 'Email Address' ||
          field.name === 'email_address'
      );

      if (!emailField) {
        throw new Error(
          'Email field not found in the list. Available fields: ' +
            (fieldsData.fields?.map((f: ClickUpField) => f.name).join(', ') || 'none')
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

      const response = await fetch(`${CLICKUP_API_BASE}/list/${this.leadsListId}/task`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(taskData),
      });

      if (!response.ok) {
        throw new Error(`ClickUp API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating lead:', error);
      throw error;
    }
  }

  /**
   * Update lead fields
   */
  async updateLeadFields(
    leadId: string,
    fields: Record<string, string | number | boolean | null>
  ): Promise<ClickUpTask> {
    try {
      // First, get the current task to get field IDs
      const currentTask = await this.getTask(leadId);
      if (!currentTask) {
        throw new Error('Task not found');
      }

      // If no custom fields exist, get them from the list
      let availableFields = currentTask.custom_fields || [];
      if (availableFields.length === 0) {
        const listResponse = await fetch(`${CLICKUP_API_BASE}/list/${this.leadsListId}`, {
          headers: getHeaders(),
        });
        if (listResponse.ok) {
          const listData = await listResponse.json();
          availableFields = listData.fields || [];
        }
      }

      const customFields: ClickUpCustomField[] = [];

      // Map field names to their IDs and create custom field objects
      for (const [fieldName, value] of Object.entries(fields)) {
        const existingField = findCustomField(availableFields, fieldName);
        if (existingField) {
          customFields.push({
            id: existingField.id,
            name: fieldName,
            value,
          });
        }
      }

      if (customFields.length === 0) {
        throw new Error('No matching custom fields found to update');
      }

      // Update each field individually using the field update endpoint
      for (const customField of customFields) {
        const fieldUpdateData = {
          value: customField.value,
        };

        const response = await fetch(`${CLICKUP_API_BASE}/task/${leadId}/field/${customField.id}`, {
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
      }

      // Return the updated task
      const updatedTask = await this.getTask(leadId);
      if (!updatedTask) {
        throw new Error('Failed to retrieve updated task');
      }
      return updatedTask;
    } catch (error) {
      console.error('Error updating lead fields:', error);
      throw error;
    }
  }

  /**
   * Get a specific task by ID
   */
  private async getTask(taskId: string): Promise<ClickUpTask | null> {
    try {
      const response = await fetch(`${CLICKUP_API_BASE}/task/${taskId}`, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`ClickUp API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting task:', error);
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
        // If search fails, we'll create a new lead
      }

      if (!lead) {
        // Create new lead if doesn't exist
        lead = await this.createLead(email);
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
        // If search fails, we'll create a new lead
      }

      if (!lead) {
        // Create new lead if doesn't exist
        lead = await this.createLead(email);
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

// Export a default instance (you'll need to provide teamId and leadsListId)
export const createClickUpService = (teamId: string, leadsListId: string) => {
  return new ClickUpService(teamId, leadsListId);
};
