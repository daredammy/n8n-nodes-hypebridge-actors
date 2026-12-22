import { IExecuteFunctions, INodeProperties } from 'n8n-workflow';

function getFixedCollectionParam(
	context: IExecuteFunctions,
	paramName: string,
	itemIndex: number,
	optionName: string,
	transformType: 'passthrough' | 'mapValues' | 'keyValue',
): Record<string, any> {
	const param = context.getNodeParameter(paramName, itemIndex, {}) as { [key: string]: any[] };
	if (!param?.[optionName]?.length) return {};

	let result: any = param[optionName];
	if (transformType === 'mapValues') {
		result = result.map((item: any) => item.value);
	} else if (transformType === 'keyValue') {
		const kvObj: Record<string, any> = {};
		for (const item of result) {
			if (item.key !== undefined && item.key !== '') {
				kvObj[item.key] = item.value;
			}
		}
		result = kvObj;
	}
	return { [paramName]: result };
}

function getOptionalParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	const value = context.getNodeParameter(paramName, itemIndex, undefined);
	return value !== undefined && value !== null && value !== '' ? { [paramName]: value } : {};
}

export function buildActorInput(
	context: IExecuteFunctions,
	itemIndex: number,
	defaultInput: Record<string, any>,
): Record<string, any> {
	return {
		...defaultInput,
		// FDA Reading Room or PDF URLs (startUrls)
		...getFixedCollectionParam(context, 'startUrls', itemIndex, 'items', 'passthrough'),
		// Maximum documents per run (maxPdfs)
		maxPdfs: context.getNodeParameter('maxPdfs', itemIndex, 10),
		// Extract observations and official CFR references (getForm483Details)
		getForm483Details: context.getNodeParameter('getForm483Details', itemIndex, false),
		// Discovery mode (mode)
		...getOptionalParam(context, 'mode', itemIndex),
		// Save diagnostics (debugMode)
		debugMode: context.getNodeParameter('debugMode', itemIndex, false),
	};
}

const authenticationProperties: INodeProperties[] = [
	{
		displayName: 'Authentication',
		name: 'authentication',
		type: 'options',
		options: [
			{
				name: 'API Key',
				value: 'apifyApi',
			},
			{
				name: 'OAuth2',
				value: 'apifyOAuth2Api',
			},
		],
		default: 'apifyApi',
		description: 'Choose which authentication method to use',
	},
];

export const actorProperties: INodeProperties[] = [
  {
    "displayName": "FDA Reading Room or PDF URLs",
    "name": "startUrls",
    "description": "Use the OII FOIA Electronic Reading Room or direct FDA media download URLs for Form 483 PDFs.",
    "required": false,
    "default": {},
    "type": "fixedCollection",
    "typeOptions": {
      "multipleValues": true
    },
    "options": [
      {
        "name": "items",
        "displayName": "items",
        "values": [
          {
            "displayName": "item",
            "name": "url",
            "type": "string",
            "default": ""
          }
        ]
      }
    ]
  },
  {
    "displayName": "Maximum documents per run",
    "name": "maxPdfs",
    "description": "Caps unique documents started across all inputs. The time and spending limits may stop the run earlier.",
    "required": false,
    "default": 10,
    "type": "number",
    "typeOptions": {
      "minValue": 1,
      "maxValue": 25
    }
  },
  {
    "displayName": "Extract observations and official CFR references",
    "name": "getForm483Details",
    "description": "Parse PDFs discovered from the index. When off, the index returns document metadata. Direct FDA PDF URLs always return observation rows.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Discovery mode",
    "name": "mode",
    "description": "Latest reads new publications on demand. Monitor retains a publication checkpoint. Backfill walks and drains the published archive across runs.",
    "required": false,
    "default": "latest",
    "type": "options",
    "options": [
      {
        "name": "Latest publications",
        "value": "latest"
      },
      {
        "name": "Monitor new publications",
        "value": "monitor"
      },
      {
        "name": "Backfill the archive",
        "value": "backfill"
      }
    ]
  },
  {
    "displayName": "Save diagnostics",
    "name": "debugMode",
    "description": "Save bounded, sanitized diagnostics for index and PDF parser failures.",
    "required": false,
    "default": false,
    "type": "boolean"
  }
];

export const properties: INodeProperties[] = [...actorProperties, ...authenticationProperties];
