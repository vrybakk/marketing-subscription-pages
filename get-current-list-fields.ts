#!/usr/bin/env bun

/**
 * Utility script to fetch custom fields and dropdown options for the configured ClickUp list
 * Run with: bun get-current-list-fields.ts
 */

import { getListFieldsAndOptions } from './src/services/clickup';

const CLICKUP_LEADS_LIST_ID = process.env.CLICKUP_LEADS_LIST_ID;

if (!CLICKUP_LEADS_LIST_ID) {
  console.error('❌ CLICKUP_LEADS_LIST_ID environment variable is required');
  process.exit(1);
}

async function main() {
  try {
    console.log('🔍 Fetching custom fields for your configured ClickUp list...\n');
    console.log(`📝 List ID: ${CLICKUP_LEADS_LIST_ID}\n`);

    const data = await getListFieldsAndOptions(CLICKUP_LEADS_LIST_ID!);

    console.log('🔧 Custom Fields and Dropdown Options:');
    console.log('=====================================\n');
    console.log(`📝 List: ${data.listName} (ID: ${data.listId})\n`);

    if (data.fields.length > 0) {
      data.fields.forEach((field, fieldIndex) => {
        console.log(`🔧 Field ${fieldIndex + 1}: ${field.name} (ID: ${field.id})`);
        console.log(`   Type: ${field.type}`);

        // Show dropdown options if it's a dropdown field
        if (field.type === 'drop_down' && field.options) {
          console.log(`   📋 Dropdown Options:`);
          field.options.forEach((option, optionIndex) => {
            console.log(`      ${optionIndex + 1}. ${option.name} (ID: ${option.id})`);
          });
        }

        console.log('');
      });
    } else {
      console.log('🔧 No custom fields found in this list');
    }

    console.log('\n✅ Done! Here are the IDs you need:');
    console.log('   - Field IDs for custom fields');
    console.log('   - Option IDs for dropdown values');
    console.log('\n💡 Update your constants in src/types/index.ts with these IDs');
  } catch (error) {
    console.error('❌ Error fetching list fields:', error);
    process.exit(1);
  }
}

main();
