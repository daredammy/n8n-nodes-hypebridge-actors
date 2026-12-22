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
		// Official source URLs (startUrls)
		...getFixedCollectionParam(context, 'startUrls', itemIndex, 'items', 'passthrough'),
		// Maximum rows (maxItems)
		maxItems: context.getNodeParameter('maxItems', itemIndex, 200),
		// Get filing details (getFilingDetails)
		getFilingDetails: context.getNodeParameter('getFilingDetails', itemIndex, false),
		// Include GA appeals (includeGaAppeals)
		includeGaAppeals: context.getNodeParameter('includeGaAppeals', itemIndex, false),
		// Include GA extensions (includeGaExtensions)
		includeGaExtensions: context.getNodeParameter('includeGaExtensions', itemIndex, false),
		// Include NC exemptions & no-reviews (includeNcExemptions)
		includeNcExemptions: context.getNodeParameter('includeNcExemptions', itemIndex, false),
		// Include NC issued certificates (includeNcCertificates)
		includeNcCertificates: context.getNodeParameter('includeNcCertificates', itemIndex, false),
		// Include NC written comments (includeNcComments)
		includeNcComments: context.getNodeParameter('includeNcComments', itemIndex, false),
		// Parse deep NC findings (includeDeepFindings)
		includeDeepFindings: context.getNodeParameter('includeDeepFindings', itemIndex, false),
		// Include reference metadata in OUTPUT (includeReferenceData)
		includeReferenceData: context.getNodeParameter('includeReferenceData', itemIndex, false),
		// Feed mode (mode)
		...getOptionalParam(context, 'mode', itemIndex),
		// North Carolina review cycles (ncReviewCycles)
		ncReviewCycles: context.getNodeParameter('ncReviewCycles', itemIndex, 3),
		// Save failure diagnostics (debugMode)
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
    "displayName": "Official source URLs",
    "name": "startUrls",
    "description": "Use the GA tracking index, NC application log index, or official primary report PDFs. Omit to use both indexes. Direct NC logs include available project detail.",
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
    "displayName": "Maximum rows",
    "name": "maxItems",
    "description": "Total filing rows across both states. In changes mode, any remaining changes stay pending for later runs.",
    "required": false,
    "default": 200,
    "type": "number",
    "typeOptions": {
      "minValue": 1,
      "maxValue": 2000
    }
  },
  {
    "displayName": "Get filing details",
    "name": "getFilingDetails",
    "description": "Look up matched NC public hearings reports, single-project notices, findings, and decision letters for applicants, timetables, approved capital expenditures, conditions, and appeal deadlines. Published NC decisions are included in the base feed.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Include GA appeals",
    "name": "includeGaAppeals",
    "description": "Emit Georgia Appealed Determinations and Appealed CON Projects from the same report PDF (no extra HTTP requests).",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Include GA extensions",
    "name": "includeGaExtensions",
    "description": "Emit Georgia Requests for Extended Implementation/Effective Period with approved costs and extended mandatory completion dates.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Include NC exemptions & no-reviews",
    "name": "includeNcExemptions",
    "description": "Collect North Carolina No Reviews and Exemptions HTML table rows matching the selected review-cycle window.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Include NC issued certificates",
    "name": "includeNcCertificates",
    "description": "Join recent North Carolina Certificates Issued PDFs for certificate issuance dates, approved capital expenditures, and first progress report due dates.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Include NC written comments",
    "name": "includeNcComments",
    "description": "Attach written comment counts and commenting party names from North Carolina comments/index.html when matched by project ID.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Parse deep NC findings",
    "name": "includeDeepFindings",
    "description": "Extract full NC findings PDFs (up to 150 pages) for capital cost breakdowns, funding sources, statutory criteria conformity, parent ownership, and pro forma summaries.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Include reference metadata in OUTPUT",
    "name": "includeReferenceData",
    "description": "Save GA need projections, batching calendar, Appeal Panel roster, portal metadata, NC review schedule text, and annual CON cost thresholds under referenceData in the OUTPUT record.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Feed mode",
    "name": "mode",
    "description": "Snapshot returns the selected publications each run. Changes requires a saved Apify task and emits a baseline plus subsequent updates.",
    "required": false,
    "default": "snapshot",
    "type": "options",
    "options": [
      {
        "name": "Snapshot",
        "value": "snapshot"
      },
      {
        "name": "New and changed filings",
        "value": "changes"
      }
    ]
  },
  {
    "displayName": "North Carolina review cycles",
    "name": "ncReviewCycles",
    "description": "Number of most recent NC review cycles to scan from the index. Explicit zero-application cycles count. Direct PDF runs use the chosen document.",
    "required": false,
    "default": 3,
    "type": "number",
    "typeOptions": {
      "minValue": 1,
      "maxValue": 24
    }
  },
  {
    "displayName": "Save failure diagnostics",
    "name": "debugMode",
    "description": "Save bounded, sanitized source structure and parser diagnostics in this run's key-value store.",
    "required": false,
    "default": false,
    "type": "boolean"
  }
];

export const properties: INodeProperties[] = [...actorProperties, ...authenticationProperties];
