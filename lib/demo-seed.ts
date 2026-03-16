import type {
  ActivityType,
  AnomalyStatus,
  AnomalyType,
  ResolutionType,
  Severity
} from "@/lib/contracts";

export type DemoSeedEntry = {
  order: {
    externalOrderId: string;
    orderDate: string;
    customerName: string;
    customerEmail: string | null;
    shippingAddress: string | null;
    productName: string;
    productVariant: string | null;
    productSku: string | null;
    orderValue: number;
    supplierName: string;
    waybillNumber: string | null;
  };
  anomaly: {
    type: AnomalyType;
    status: AnomalyStatus;
    severity: Severity;
    description: string;
    assignedTo: string | null;
    resolutionType?: ResolutionType | null;
    resolutionNotes?: string | null;
    createdAt: string;
    updatedAt: string;
    resolvedAt?: string | null;
  };
  activity: Array<{
    type: ActivityType;
    content: string;
    author: string;
    createdAt: string;
  }>;
};

export const demoSeedData: DemoSeedEntry[] = [
  {
    order: {
      externalOrderId: "LUC-24031",
      orderDate: "2026-03-06T08:15:00Z",
      customerName: "Luca Moretti",
      customerEmail: "luca@ateliermerchant.com",
      shippingAddress: "Via Torino 12, Milan, Italy",
      productName: "Merino Base Layer Set",
      productVariant: "Navy / L",
      productSku: "MBL-NV-L",
      orderValue: 84.9,
      supplierName: "广州锦衣坊",
      waybillNumber: "YXEUMI0924118"
    },
    anomaly: {
      type: "SHIPPING_DELAY",
      status: "INVESTIGATING",
      severity: "HIGH",
      description: "Supplier promised a handoff on March 8 but YunExpress still has no intake scan.",
      assignedTo: "Amina",
      createdAt: "2026-03-08T09:10:00Z",
      updatedAt: "2026-03-12T10:00:00Z"
    },
    activity: [
      {
        type: "STATUS_CHANGE",
        content: "Anomaly created in Detected.",
        author: "Ops Desk",
        createdAt: "2026-03-08T09:10:00Z"
      },
      {
        type: "ASSIGNMENT",
        content: "Assigned to Amina.",
        author: "Ops Lead",
        createdAt: "2026-03-08T09:16:00Z"
      },
      {
        type: "STATUS_CHANGE",
        content: "Status changed from Detected to Investigating.",
        author: "Amina",
        createdAt: "2026-03-09T03:40:00Z"
      }
    ]
  },
  {
    order: {
      externalOrderId: "ELA-24058",
      orderDate: "2026-03-05T11:20:00Z",
      customerName: "Elena Foster",
      customerEmail: "elena@northlane.co",
      shippingAddress: "1781 West Grand Ave, Chicago, USA",
      productName: "Structured Tote Bag",
      productVariant: "Sand",
      productSku: "TOTE-SAND",
      orderValue: 62,
      supplierName: "温州皮具工坊",
      waybillNumber: "YXUSCH4432190"
    },
    anomaly: {
      type: "WRONG_ITEM",
      status: "SUPPLIER_CONTACTED",
      severity: "CRITICAL",
      description: "Customer received a black bag instead of sand and wants a fast replacement.",
      assignedTo: "Leo",
      createdAt: "2026-03-07T12:00:00Z",
      updatedAt: "2026-03-11T09:20:00Z"
    },
    activity: [
      {
        type: "STATUS_CHANGE",
        content: "Anomaly created in Detected.",
        author: "Ops Desk",
        createdAt: "2026-03-07T12:00:00Z"
      },
      {
        type: "STATUS_CHANGE",
        content: "Status changed from Detected to Supplier contacted.",
        author: "Leo",
        createdAt: "2026-03-07T16:32:00Z"
      },
      {
        type: "NOTE",
        content: "Supplier confirmed pick error and is checking express reship timing.",
        author: "Leo",
        createdAt: "2026-03-08T02:20:00Z"
      }
    ]
  },
  {
    order: {
      externalOrderId: "MIA-24102",
      orderDate: "2026-03-10T09:40:00Z",
      customerName: "Mia Dubois",
      customerEmail: "mia@atelier-rouge.fr",
      shippingAddress: "11 Rue Bichat, Paris, France",
      productName: "Silk Sleep Camisole",
      productVariant: "Rose / M",
      productSku: "SILK-CAMI-RS-M",
      orderValue: 45.5,
      supplierName: "杭州丝绸之家",
      waybillNumber: null
    },
    anomaly: {
      type: "QUALITY_DEFECT",
      status: "DETECTED",
      severity: "MEDIUM",
      description: "QC photo shows loose stitching near the left strap.",
      assignedTo: null,
      createdAt: "2026-03-11T05:00:00Z",
      updatedAt: "2026-03-11T05:00:00Z"
    },
    activity: [
      {
        type: "STATUS_CHANGE",
        content: "Anomaly created in Detected.",
        author: "System",
        createdAt: "2026-03-11T05:00:00Z"
      },
      {
        type: "NOTE",
        content: "Hold the parcel until supplier confirms whether rework is faster than remake.",
        author: "Ops Desk",
        createdAt: "2026-03-11T05:12:00Z"
      }
    ]
  },
  {
    order: {
      externalOrderId: "NOA-24111",
      orderDate: "2026-03-09T13:00:00Z",
      customerName: "Noah Wright",
      customerEmail: "support@roamandridge.com",
      shippingAddress: "4 Baker Street, London, UK",
      productName: "Cashmere Rib Knit Hoodie",
      productVariant: "Stone / XL",
      productSku: "CASH-HOOD-ST-XL",
      orderValue: 119,
      supplierName: "鄂尔多斯针织",
      waybillNumber: "YXEUGB9914212"
    },
    anomaly: {
      type: "ERP_ERROR",
      status: "AWAITING_ACTION",
      severity: "HIGH",
      description: "ERP exported the wrong SKU mapping and the customer has not confirmed replacement preference.",
      assignedTo: "Chen",
      createdAt: "2026-03-10T06:50:00Z",
      updatedAt: "2026-03-13T07:10:00Z"
    },
    activity: [
      {
        type: "STATUS_CHANGE",
        content: "Anomaly created in Detected.",
        author: "System",
        createdAt: "2026-03-10T06:50:00Z"
      },
      {
        type: "STATUS_CHANGE",
        content: "Status changed from Supplier contacted to Awaiting action.",
        author: "Chen",
        createdAt: "2026-03-11T09:45:00Z"
      }
    ]
  },
  {
    order: {
      externalOrderId: "AVA-24119",
      orderDate: "2026-03-08T14:15:00Z",
      customerName: "Ava Richardson",
      customerEmail: "hello@lunastreet.com",
      shippingAddress: "725 Valencia Street, San Francisco, USA",
      productName: "Pleated Midi Skirt",
      productVariant: "Black / S",
      productSku: "SKIRT-BK-S",
      orderValue: 51.2,
      supplierName: "东莞优品服饰",
      waybillNumber: "YXUSSF2230441"
    },
    anomaly: {
      type: "SHIPPING_DELAY",
      status: "SUPPLIER_CONTACTED",
      severity: "MEDIUM",
      description: "Supplier missed pickup cut-off twice and the parcel is now four days behind dispatch.",
      assignedTo: null,
      createdAt: "2026-03-09T08:05:00Z",
      updatedAt: "2026-03-12T13:00:00Z"
    },
    activity: [
      {
        type: "STATUS_CHANGE",
        content: "Anomaly created in Detected.",
        author: "Ops Desk",
        createdAt: "2026-03-09T08:05:00Z"
      },
      {
        type: "STATUS_CHANGE",
        content: "Status changed from Investigating to Supplier contacted.",
        author: "Iris",
        createdAt: "2026-03-10T01:18:00Z"
      }
    ]
  },
  {
    order: {
      externalOrderId: "ZOE-24124",
      orderDate: "2026-03-12T10:10:00Z",
      customerName: "Zoe Campbell",
      customerEmail: "returns@coastclub.store",
      shippingAddress: "52 Queen Street, Auckland, New Zealand",
      productName: "Linen Lounge Shirt",
      productVariant: "White / M",
      productSku: "LIN-SHIRT-WH-M",
      orderValue: 39.9,
      supplierName: "广州锦衣坊",
      waybillNumber: null
    },
    anomaly: {
      type: "WRONG_ITEM",
      status: "DETECTED",
      severity: "LOW",
      description: "Warehouse photo suggests the correct shirt may have the wrong size sticker.",
      assignedTo: "Omar",
      createdAt: "2026-03-12T11:02:00Z",
      updatedAt: "2026-03-12T11:02:00Z"
    },
    activity: [
      {
        type: "STATUS_CHANGE",
        content: "Anomaly created in Detected.",
        author: "Ops Desk",
        createdAt: "2026-03-12T11:02:00Z"
      },
      {
        type: "ASSIGNMENT",
        content: "Assigned to Omar.",
        author: "Ops Desk",
        createdAt: "2026-03-12T11:05:00Z"
      }
    ]
  },
  {
    order: {
      externalOrderId: "HAR-24130",
      orderDate: "2026-03-07T16:25:00Z",
      customerName: "Harper Lewis",
      customerEmail: "ops@pineandash.com",
      shippingAddress: "88 George Street, Sydney, Australia",
      productName: "Pebbled Card Holder",
      productVariant: "Camel",
      productSku: "CARD-CM",
      orderValue: 28.75,
      supplierName: "温州皮具工坊",
      waybillNumber: "YXAUSY5512209"
    },
    anomaly: {
      type: "QUALITY_DEFECT",
      status: "RESOLVED",
      severity: "MEDIUM",
      description: "Embossed logo arrived skewed in pre-shipment QC images.",
      assignedTo: "Amina",
      resolutionType: "SUPPLIER_CREDIT",
      resolutionNotes: "Supplier credited the unit and shipped a corrected replacement in the same batch.",
      createdAt: "2026-03-08T06:20:00Z",
      updatedAt: "2026-03-10T15:00:00Z",
      resolvedAt: "2026-03-10T15:00:00Z"
    },
    activity: [
      {
        type: "STATUS_CHANGE",
        content: "Anomaly created in Detected.",
        author: "System",
        createdAt: "2026-03-08T06:20:00Z"
      },
      {
        type: "RESOLUTION",
        content: "Resolved via supplier credit: Supplier credited the unit and shipped a corrected replacement in the same batch.",
        author: "Amina",
        createdAt: "2026-03-10T15:00:00Z"
      }
    ]
  },
  {
    order: {
      externalOrderId: "EVA-24137",
      orderDate: "2026-03-06T19:45:00Z",
      customerName: "Eva Turner",
      customerEmail: "eva@hightide-shop.com",
      shippingAddress: "105 Spring St, New York, USA",
      productName: "Wool Blend Coat",
      productVariant: "Camel / M",
      productSku: "COAT-CM-M",
      orderValue: 142.35,
      supplierName: "东莞优品服饰",
      waybillNumber: "YXUSNY4418875"
    },
    anomaly: {
      type: "SHIPPING_DELAY",
      status: "INVESTIGATING",
      severity: "CRITICAL",
      description: "VIP seller promised same-week dispatch and the parcel is still in supplier staging.",
      assignedTo: "Iris",
      createdAt: "2026-03-07T07:35:00Z",
      updatedAt: "2026-03-14T08:55:00Z"
    },
    activity: [
      {
        type: "ASSIGNMENT",
        content: "Assigned to Iris.",
        author: "Ops Lead",
        createdAt: "2026-03-07T07:42:00Z"
      },
      {
        type: "NOTE",
        content: "Supplier says production paused for fabric re-dye and can only release on March 16.",
        author: "Iris",
        createdAt: "2026-03-14T08:55:00Z"
      }
    ]
  },
  {
    order: {
      externalOrderId: "NIA-24144",
      orderDate: "2026-03-11T07:50:00Z",
      customerName: "Nia Petrov",
      customerEmail: "ops@winteratelier.de",
      shippingAddress: "Kastanienallee 33, Berlin, Germany",
      productName: "Fine Knit Turtleneck",
      productVariant: "Ivory / M",
      productSku: "KNIT-IV-M",
      orderValue: 36.6,
      supplierName: "鄂尔多斯针织",
      waybillNumber: null
    },
    anomaly: {
      type: "ERP_ERROR",
      status: "DETECTED",
      severity: "HIGH",
      description: "ERP duplicated the seller order and generated a mismatched warehouse pick ticket.",
      assignedTo: null,
      createdAt: "2026-03-11T08:12:00Z",
      updatedAt: "2026-03-11T08:12:00Z"
    },
    activity: [
      {
        type: "STATUS_CHANGE",
        content: "Anomaly created in Detected.",
        author: "System",
        createdAt: "2026-03-11T08:12:00Z"
      },
      {
        type: "NOTE",
        content: "Order was blocked from release before the duplicate shipment label could print.",
        author: "Ops Desk",
        createdAt: "2026-03-11T08:20:00Z"
      }
    ]
  },
  {
    order: {
      externalOrderId: "SOP-24152",
      orderDate: "2026-03-10T15:35:00Z",
      customerName: "Sophie Grant",
      customerEmail: "hello@cloudmarket.co",
      shippingAddress: "20 Dame Street, Dublin, Ireland",
      productName: "Bias Cut Silk Skirt",
      productVariant: "Champagne / S",
      productSku: "SILK-SK-CH-S",
      orderValue: 74.4,
      supplierName: "杭州丝绸之家",
      waybillNumber: "YXEUIE1186204"
    },
    anomaly: {
      type: "QUALITY_DEFECT",
      status: "AWAITING_ACTION",
      severity: "HIGH",
      description: "Post-packaging photo shows a pull line and the seller is deciding refund vs reship.",
      assignedTo: "Chen",
      createdAt: "2026-03-10T16:12:00Z",
      updatedAt: "2026-03-13T10:25:00Z"
    },
    activity: [
      {
        type: "STATUS_CHANGE",
        content: "Anomaly created in Detected.",
        author: "Ops Desk",
        createdAt: "2026-03-10T16:12:00Z"
      },
      {
        type: "STATUS_CHANGE",
        content: "Status changed from Investigating to Awaiting action.",
        author: "Chen",
        createdAt: "2026-03-11T03:40:00Z"
      }
    ]
  }
];
