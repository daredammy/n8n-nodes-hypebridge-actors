import { IExecuteFunctions, INodeProperties } from 'n8n-workflow';

export function buildActorInput(
	context: IExecuteFunctions,
	itemIndex: number,
	defaultInput: Record<string, any>,
): Record<string, any> {
	return {
		...defaultInput,
		// Sectors (sectors)
		sectors: context.getNodeParameter('sectors', itemIndex, []),
		// Maximum project appraisals (maxItems)
		maxItems: context.getNodeParameter('maxItems', itemIndex, 50),
		// Publication lookback in days (daysBack)
		daysBack: context.getNodeParameter('daysBack', itemIndex, 30),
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
    "displayName": "Sectors",
    "name": "sectors",
    "description": "Leave empty to include all central EAC sectors.",
    "required": false,
    "default": [],
    "type": "multiOptions",
    "options": [
      {
        "name": "Coal Mining",
        "value": "Coal Mining"
      },
      {
        "name": "INFRA-1 (Highways, Industrial Areas)",
        "value": "INFRA-1"
      },
      {
        "name": "INFRA-2 (Airports, Waste Facilities, Ports)",
        "value": "INFRA-2"
      },
      {
        "name": "Industrial Projects - 1 (Steel, Cement, Paper, Tanning)",
        "value": "Industrial Projects - 1"
      },
      {
        "name": "Industrial Projects - 2 (Oil & Gas, Petrochemicals, Distilleries)",
        "value": "Industrial Projects - 2"
      },
      {
        "name": "Industrial Projects - 3 (Chemicals, Pharmaceuticals, Pesticides)",
        "value": "Industrial Projects - 3"
      },
      {
        "name": "Non-Coal Mining",
        "value": "Non-Coal Mining"
      },
      {
        "name": "River Valley and Hydroelectric Projects",
        "value": "River Valley and Hydroelectric Projects"
      },
      {
        "name": "Thermal Projects",
        "value": "Thermal Projects"
      }
    ]
  },
  {
    "displayName": "Maximum project appraisals",
    "name": "maxItems",
    "description": "Maximum number of matching rows to deliver.",
    "required": false,
    "default": 50,
    "type": "number",
    "typeOptions": {
      "minValue": 1,
      "maxValue": 500
    }
  },
  {
    "displayName": "Publication lookback in days",
    "name": "daysBack",
    "description": "Include minutes published or updated within this many India calendar days, including today. Results are limited to the harvested archive.",
    "required": false,
    "default": 30,
    "type": "number",
    "typeOptions": {
      "minValue": 1,
      "maxValue": 730
    }
  }
];

export const properties: INodeProperties[] = [...actorProperties, ...authenticationProperties];
