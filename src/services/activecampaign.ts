import type {
  ActiveCampaignContact,
  ActiveCampaignContactSyncRequest,
  ActiveCampaignListAssociationRequest,
} from '../types/index.js';

const ACTIVECAMPAIGN_API_URL = process.env.ACTIVECAMPAIGN_API_URL;
const ACTIVECAMPAIGN_API_KEY = process.env.ACTIVECAMPAIGN_API_KEY;

if (!ACTIVECAMPAIGN_API_URL || !ACTIVECAMPAIGN_API_KEY) {
  throw new Error('ACTIVECAMPAIGN_API_URL and ACTIVECAMPAIGN_API_KEY environment variables are required');
}

// ActiveCampaign API headers
const getHeaders = () => ({
  'Api-Token': ACTIVECAMPAIGN_API_KEY,
  'Content-Type': 'application/json',
});

export class ActiveCampaignService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = ACTIVECAMPAIGN_API_URL!;
  }

  /**
   * Find a contact by email
   */
  async findContactByEmail(email: string): Promise<ActiveCampaignContact | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/3/contacts?email=${encodeURIComponent(email)}`, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`ActiveCampaign API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.contacts && data.contacts.length > 0 ? data.contacts[0] : null;
    } catch (error) {
      console.error('Error finding contact by email:', error);
      throw error;
    }
  }

  /**
   * Create or update a contact
   */
  async createOrUpdateContact(email: string, firstName?: string, lastName?: string): Promise<ActiveCampaignContact> {
    try {
      const contactData: ActiveCampaignContactSyncRequest = {
        contact: {
          email,
          first_name: firstName,
          last_name: lastName,
        },
      };

      const response = await fetch(`${this.baseUrl}/api/3/contact/sync`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(contactData),
      });

      if (!response.ok) {
        throw new Error(`ActiveCampaign API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.contact;
    } catch (error) {
      console.error('Error creating/updating contact:', error);
      throw error;
    }
  }

  /**
   * Add a contact to a list
   */
  async addContactToList(contactId: string, listId: string): Promise<void> {
    try {
      const listData: ActiveCampaignListAssociationRequest = {
        contactList: {
          list: listId,
          contact: contactId,
          status: 1, // 1 = active/confirmed
        },
      };

      const response = await fetch(`${this.baseUrl}/api/3/contactLists`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(listData),
      });

      if (!response.ok) {
        // If contact is already in the list, that's okay
        if (response.status === 422) {
          console.log('Contact already in list or other validation error');
          return;
        }
        throw new Error(`ActiveCampaign API error: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error adding contact to list:', error);
      throw error;
    }
  }

  /**
   * Remove a contact from a list (unsubscribe)
   */
  async removeContactFromList(contactId: string, listId: string): Promise<void> {
    try {
      // First, get the contact's current list associations
      const contact = await this.getContact(contactId);
      if (!contact) {
        throw new Error('Contact not found');
      }

      // Find the specific list association by matching the list ID
      // The API response structure might have different field names
      const listAssociation = contact.lists?.find((list) => list.list === listId || list.id === listId);

      if (!listAssociation) {
        console.log('Contact not in specified list.');
        return;
      }

      // Update the list association to unsubscribed using the contactList ID
      const listData: ActiveCampaignListAssociationRequest = {
        contactList: {
          list: listId,
          contact: contactId,
          status: 2, // 2 = unsubscribed
        },
      };

      const response = await fetch(`${this.baseUrl}/api/3/contactLists/${listAssociation.id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(listData),
      });

      if (!response.ok) {
        throw new Error(`ActiveCampaign API error: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error removing contact from list:', error);
      throw error;
    }
  }

  /**
   * Get a specific contact by ID
   */
  private async getContact(contactId: string): Promise<ActiveCampaignContact | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/3/contacts/${contactId}?include=contactLists`, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`ActiveCampaign API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const contact = data.contact;

      // Include contactLists in the contact object for easier access
      if (data.contactLists) {
        contact.lists = data.contactLists;
      }

      return contact;
    } catch (error) {
      console.error('Error getting contact:', error);
      throw error;
    }
  }

  /**
   * Subscribe a contact to a list
   */
  async subscribeContact(
    email: string,
    listId: string,
    firstName?: string,
    lastName?: string
  ): Promise<ActiveCampaignContact> {
    try {
      // Find or create contact
      let contact = await this.findContactByEmail(email);

      if (!contact) {
        contact = await this.createOrUpdateContact(email, firstName, lastName);
      }

      // Add contact to the specified list
      await this.addContactToList(contact.id, listId);

      return contact;
    } catch (error) {
      console.error('Error subscribing contact:', error);
      throw error;
    }
  }

  /**
   * Unsubscribe a contact from a list
   */
  async unsubscribeContact(email: string, listId: string): Promise<ActiveCampaignContact | null> {
    try {
      // Find contact
      const contact = await this.findContactByEmail(email);

      if (!contact) {
        console.log('Contact not found for unsubscribe');
        return null;
      }

      // Remove contact from the specified list
      await this.removeContactFromList(contact.id, listId);

      return contact;
    } catch (error) {
      console.error('Error unsubscribing contact:', error);
      throw error;
    }
  }
}

// Export a default instance
export const activeCampaignService = new ActiveCampaignService();
