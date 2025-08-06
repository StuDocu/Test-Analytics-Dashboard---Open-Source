import { Result, Bug, Group, CustomField } from '../types/shortcut';
import crypto from 'crypto';
import { logger } from '../utils/logger';

type ShortcutResponse = {
  data: Bug[];
  next: string | null;
};

export class BugService {
  private SHORTCUT_API_TOKEN: string;
  private SHORTCUT_API_URL: string;
  private SHORTCUT_GROUPS_API_URL: string;
  private SHORTCUT_CUSTOM_FIELDS_API_URL: string;

  constructor() {
    this.SHORTCUT_API_TOKEN = process.env.SHORTCUT_API_TOKEN || '';
    this.SHORTCUT_API_URL = 'https://api.app.shortcut.com/api/v3/search/stories';
    this.SHORTCUT_GROUPS_API_URL = 'https://api.app.shortcut.com/api/v3/groups';
    this.SHORTCUT_CUSTOM_FIELDS_API_URL = 'https://api.app.shortcut.com/api/v3/custom-fields';

    if (!this.SHORTCUT_API_TOKEN) {
      logger.error('SHORTCUT_API_TOKEN is not set');
      throw new Error('SHORTCUT_API_TOKEN environment variable is required');
    }
  }

  async getAllBugs(): Promise<Result<any>> {
    try {
      const [bugsResult, groupsResult, customFieldsResult] = await Promise.all([
        this.getAllBugCardsFromShortcut(),
        this.getAllGroupsFromShortcut(),
        this.getAllCustomFieldsFromShortcut()
      ]);

      if (!bugsResult.success || !groupsResult.success || !customFieldsResult.success) {
        throw new Error('Failed to fetch data from Shortcut');
      }

      const formattedBugs = this.formatBugData(
        bugsResult.value!, 
        groupsResult.value!, 
        customFieldsResult.value!
      );

      return { success: true, value: formattedBugs };
    } catch (error) {
      return { success: false, error };
    }
  }

  private async getAllBugCardsFromShortcut(): Promise<Result<Bug[]>> {
    const query = `type:bug !is:archived !is:done`;
    let allBugs: Bug[] = [];
    let next: string | null = null;

    try {
      do {
        const url = next 
          ? new URL(next, this.SHORTCUT_API_URL).toString()
          : `${this.SHORTCUT_API_URL}?query=${encodeURIComponent(query)}`;

        const requestId = crypto.randomUUID();
        const sessionId = crypto.randomUUID();
        
        const response: Response = await fetch(url, {
          method: 'GET',
          headers: {
            'Shortcut-Token': this.SHORTCUT_API_TOKEN,
            'Content-Type': 'application/json',
            'X-Request-Id': requestId,
            'X-Session-Id': sessionId
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          logger.error('Shortcut API error', { status: response.status, error: errorData });
          throw new Error(`Shortcut API error: ${response.status}, ${JSON.stringify(errorData)}`);
        }

        const data: ShortcutResponse = await response.json();
        allBugs = allBugs.concat(data.data);
        next = data.next;
      } while (next && !next.includes('page_size=1'));

      return { success: true, value: allBugs };
    } catch (error) {
      logger.error('Error in getAllBugCardsFromShortcut', { error });
      return { success: false, error };
    }
  }

  private async getAllGroupsFromShortcut(): Promise<Result<Group[]>> {
    try {
      const requestId = crypto.randomUUID();
      const sessionId = crypto.randomUUID();

      const response = await fetch(this.SHORTCUT_GROUPS_API_URL, {
        headers: {
          'Shortcut-Token': this.SHORTCUT_API_TOKEN,
          'Content-Type': 'application/json',
          'x-request-id': requestId,
          'x-session-id': sessionId
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const groups = await response.json();
      return { success: true, value: groups };
    } catch (error) {
      return { success: false, error };
    }
  }

  private async getAllCustomFieldsFromShortcut(): Promise<Result<CustomField[]>> {
    try {
      const requestId = crypto.randomUUID();
      const sessionId = crypto.randomUUID();

      const response = await fetch(this.SHORTCUT_CUSTOM_FIELDS_API_URL, {
        method: 'GET',
        headers: {
          'Shortcut-Token': this.SHORTCUT_API_TOKEN,
          'Content-Type': 'application/json',
          'X-Request-Id': requestId,
          'X-Session-Id': sessionId
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        logger.error('Shortcut API error', { status: response.status, error: errorData });
        throw new Error(`HTTP error! status: ${response.status}, details: ${JSON.stringify(errorData)}`);
      }

      const fields = await response.json();
      return { success: true, value: fields };
    } catch (error) {
      logger.error('Error in getAllCustomFieldsFromShortcut', { error });
      return { success: false, error };
    }
  }

  private formatBugData(bugs: Bug[], groups: Group[], customFields: CustomField[]): any[] {
    return bugs
      .filter(bug => bug.created_at)
      .map(bug => ({
        id: bug.id,
        title: bug.name,
        status: bug.started_at ? (bug.completed_at ? 'completed' : 'in_progress') : 'todo',
        team: groups.find(g => g.id === bug.group_id)?.name || 'Unassigned',
        customFields: this.formatCustomFields(bug.custom_fields, customFields),
        createdAt: new Date(bug.created_at).toISOString(),
        updatedAt: bug.updated_at ? new Date(bug.updated_at).toISOString() : undefined
      }));
  }

  private formatCustomFields(bugFields: Bug['custom_fields'], customFields: CustomField[]): Record<string, string> {
    const formattedFields: Record<string, string> = {};
    
    bugFields.forEach(field => {
      const customField = customFields.find(cf => cf.id === field.field_id);
      if (customField) {
        formattedFields[customField.name] = field.value;
      }
    });
    
    return formattedFields;
  }
} 