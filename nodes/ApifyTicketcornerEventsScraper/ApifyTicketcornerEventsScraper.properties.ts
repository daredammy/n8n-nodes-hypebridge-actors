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

function getDateParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	const value = context.getNodeParameter(paramName, itemIndex, undefined);
	if (value === undefined || value === null || value === '') return {};
	const date = String(value).slice(0, 10);
	return { [paramName]: date };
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
		// Start URLs (startUrls)
		...getFixedCollectionParam(context, 'startUrls', itemIndex, 'items', 'passthrough'),
		// Max events (maxEvents)
		maxEvents: context.getNodeParameter('maxEvents', itemIndex, 100),
		// City (city)
		...getOptionalParam(context, 'city', itemIndex),
		// Search term (searchTerm)
		...getOptionalParam(context, 'searchTerm', itemIndex),
		// Categories (categories)
		...getFixedCollectionParam(context, 'categories', itemIndex, 'values', 'mapValues'),
		// Date from (YYYY-MM-DD) (dateFrom)
		...getDateParam(context, 'dateFrom', itemIndex),
		// Date to (YYYY-MM-DD) (dateTo)
		...getDateParam(context, 'dateTo', itemIndex),
		// Language (language)
		...getOptionalParam(context, 'language', itemIndex),
		// Only available events (inStockOnly)
		inStockOnly: context.getNodeParameter('inStockOnly', itemIndex, false),
		// Include fanSALE resale offers (includeResaleOffers)
		includeResaleOffers: context.getNodeParameter('includeResaleOffers', itemIndex, false),
		// Max pages per query (maxPages)
		maxPages: context.getNodeParameter('maxPages', itemIndex, 50),
		// Max concurrency (maxConcurrency)
		maxConcurrency: context.getNodeParameter('maxConcurrency', itemIndex, 2),
		// Debug mode (debugMode)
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
    "displayName": "Start URLs",
    "name": "startUrls",
    "description": "Ticketcorner listing, city, artist, or event URLs (e.g. https://www.ticketcorner.ch/en/city/zuerich-21/ or https://www.ticketcorner.ch/en/events/). Optional when using City or Search term below.",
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
    "displayName": "Max events",
    "name": "maxEvents",
    "description": "Maximum number of event performances to return across all inputs.",
    "required": false,
    "default": 100,
    "type": "number",
    "typeOptions": {
      "minValue": 1,
      "maxValue": 5000
    }
  },
  {
    "displayName": "City",
    "name": "city",
    "description": "Optional Swiss city filter (e.g. Zürich, Basel, Bern, Geneva, Lausanne, Lucerne, Lugano). Resolved against Ticketcorner's live city list.",
    "required": false,
    "default": "",
    "type": "string"
  },
  {
    "displayName": "Search term",
    "name": "searchTerm",
    "description": "Optional keyword or artist filter.",
    "required": false,
    "default": "",
    "type": "string"
  },
  {
    "displayName": "Categories",
    "name": "categories",
    "description": "Optional Ticketcorner categories (e.g. Music, Culture, Sports, Entertainment).",
    "required": false,
    "default": {},
    "type": "fixedCollection",
    "typeOptions": {
      "multipleValues": true
    },
    "options": [
      {
        "name": "values",
        "displayName": "Values",
        "values": [
          {
            "displayName": "Value",
            "name": "value",
            "type": "string",
            "default": ""
          }
        ]
      }
    ]
  },
  {
    "displayName": "Date from (YYYY-MM-DD)",
    "name": "dateFrom",
    "description": "Include events starting on or after this date (YYYY-MM-DD).",
    "required": false,
    "default": "",
    "type": "dateTime"
  },
  {
    "displayName": "Date to (YYYY-MM-DD)",
    "name": "dateTo",
    "description": "Include events starting on or before this date (YYYY-MM-DD).",
    "required": false,
    "default": "",
    "type": "dateTime"
  },
  {
    "displayName": "Language",
    "name": "language",
    "description": "Language for event titles, descriptions, and categories.",
    "required": false,
    "default": "en",
    "type": "options",
    "options": [
      {
        "name": "English",
        "value": "en"
      },
      {
        "name": "Deutsch",
        "value": "de"
      },
      {
        "name": "Français",
        "value": "fr"
      },
      {
        "name": "Italiano",
        "value": "it"
      }
    ]
  },
  {
    "displayName": "Only available events",
    "name": "inStockOnly",
    "description": "When enabled, returns only events with tickets currently available.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Include fanSALE resale offers",
    "name": "includeResaleOffers",
    "description": "Fetch active secondary/resale offer counts and min/max CHF prices for events tagged RESALE.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Max pages per query",
    "name": "maxPages",
    "description": "Hard cap on pages fetched per search query (50 product groups per page).",
    "required": false,
    "default": 50,
    "type": "number",
    "typeOptions": {
      "minValue": 1,
      "maxValue": 200
    }
  },
  {
    "displayName": "Max concurrency",
    "name": "maxConcurrency",
    "description": "Maximum concurrent requests.",
    "required": false,
    "default": 2,
    "type": "number",
    "typeOptions": {
      "minValue": 1,
      "maxValue": 5
    }
  },
  {
    "displayName": "Debug mode",
    "name": "debugMode",
    "description": "Enable verbose diagnostic logging.",
    "required": false,
    "default": false,
    "type": "boolean"
  }
];

export const properties: INodeProperties[] = [...actorProperties, ...authenticationProperties];
