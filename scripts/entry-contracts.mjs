// Each typed store's entry contract, and the validator the append script runs
// on every entry before it is added. Claude's file tools are denied on this
// file.
export const CONTRACTS = {
  "launch-history": {
    "typeField": "type",
    "idField": "txn",
    "refuse": [
      {
        "field": "source",
        "values": [
          "made-up"
        ],
        "recursive": true,
        "why": "Launch history is the live launch's record and never takes made-up answers. Record what the owner or decider actually said, or run the scenario as a practice launch"
      }
    ],
    "common": {
      "required": [
        "type",
        "launch",
        "at",
        "source"
      ],
      "fields": {
        "launch": {
          "type": "string",
          "nonEmpty": true
        },
        "at": {
          "type": "datetime"
        },
        "source": {
          "enum": [
            "owner",
            "relayed",
            "made-up"
          ]
        },
        "decided_by": {
          "type": "string",
          "nullable": true
        },
        "words": {
          "type": "string",
          "nullable": true
        },
        "conditions": {
          "type": "array",
          "items": {
            "type": "object",
            "required": [
              "id",
              "text",
              "owner",
              "due",
              "missing",
              "adopted_from",
              "words"
            ],
            "fields": {
              "id": {
                "type": "string",
                "nonEmpty": true
              },
              "text": {
                "type": "string",
                "nullable": true,
                "nonEmpty": true
              },
              "owner": {
                "type": "string",
                "nullable": true,
                "nonEmpty": true
              },
              "due": {
                "type": "date",
                "nullable": true
              },
              "missing": {
                "type": "array",
                "items": {
                  "enum": [
                    "text",
                    "owner",
                    "due"
                  ]
                }
              },
              "adopted_from": {
                "enum": [
                  "packet",
                  "decider"
                ]
              },
              "words": {
                "type": "string",
                "nonEmpty": true
              }
            },
            "nullsListed": {
              "fields": [
                "text",
                "owner",
                "due"
              ],
              "in": "missing"
            }
          }
        },
        "proposed_conditions": {
          "type": "array",
          "items": {
            "type": "object",
            "required": [
              "text"
            ],
            "fields": {
              "text": {
                "type": "string",
                "nonEmpty": true
              },
              "owner": {
                "type": "string",
                "nullable": true
              },
              "due": {
                "type": "date",
                "nullable": true
              }
            }
          }
        },
        "pending": {
          "type": "array",
          "items": {
            "enum": [
              "conditions"
            ]
          }
        },
        "waivers": {
          "type": "array"
        },
        "responses": {
          "type": "array"
        },
        "txn": {
          "type": "string",
          "nonEmpty": true
        }
      }
    },
    "types": {
      "week": {
        "required": [
          "week_of",
          "status"
        ],
        "fields": {
          "week_of": {
            "type": "date"
          },
          "status": {
            "type": "object",
            "required": [
              "done",
              "red",
              "amber",
              "green",
              "unvalidated"
            ],
            "fields": {
              "done": {
                "type": "array"
              },
              "red": {
                "type": "array"
              },
              "amber": {
                "type": "array"
              },
              "green": {
                "type": "array"
              },
              "unvalidated": {
                "type": "array"
              }
            }
          },
          "sent": {
            "type": "array",
            "items": {
              "type": "object",
              "required": [
                "draft",
                "revision",
                "tasks",
                "sent_on"
              ],
              "fields": {
                "draft": {
                  "type": "integer",
                  "minimum": 1
                },
                "revision": {
                  "type": "integer",
                  "minimum": 1
                },
                "tasks": {
                  "type": "array",
                  "items": {
                    "type": "string",
                    "nonEmpty": true
                  }
                },
                "sent_on": {
                  "type": "date",
                  "nullable": true
                },
                "to": {
                  "type": "string",
                  "nullable": true
                },
                "source": {
                  "enum": [
                    "owner",
                    "relayed",
                    "made-up"
                  ]
                }
              }
            }
          },
          "responses": {
            "type": "array",
            "items": {
              "type": "object",
              "required": [
                "task",
                "owner",
                "on",
                "answers"
              ],
              "fields": {
                "task": {
                  "type": "string",
                  "nonEmpty": true
                },
                "owner": {
                  "type": "string",
                  "nonEmpty": true
                },
                "on": {
                  "type": "date",
                  "nullable": true
                },
                "answers": {
                  "type": "object",
                  "nullable": true,
                  "required": [
                    "week",
                    "draft",
                    "revision"
                  ],
                  "fields": {
                    "week": {
                      "type": "date"
                    },
                    "draft": {
                      "type": "integer",
                      "minimum": 1
                    },
                    "revision": {
                      "type": "integer",
                      "minimum": 1
                    }
                  }
                },
                "source": {
                  "enum": [
                    "owner",
                    "relayed",
                    "made-up"
                  ]
                }
              }
            }
          },
          "skipped": {
            "type": "array",
            "items": {
              "type": "object",
              "required": [
                "draft"
              ]
            }
          },
          "gate": {
            "type": "string",
            "nullable": true
          },
          "validated_by": {
            "type": "string",
            "nullable": true
          },
          "open_decisions": {
            "type": "array",
            "nullable": true
          },
          "replies": {
            "type": "array",
            "nullable": true
          }
        }
      },
      "gate-decision": {
        "required": [
          "gate",
          "revision",
          "decision",
          "decided_by",
          "words",
          "conditions",
          "proposed_conditions",
          "pending",
          "next"
        ],
        "fields": {
          "gate": {
            "type": "string",
            "nonEmpty": true
          },
          "revision": {
            "type": "integer",
            "minimum": 1
          },
          "decision": {
            "enum": [
              "go",
              "go with conditions",
              "no-go"
            ]
          },
          "decided_by": {
            "type": "string",
            "nonEmpty": true
          },
          "words": {
            "type": "string",
            "nonEmpty": true
          },
          "validated_by": {
            "type": "string",
            "nullable": true
          },
          "open_decisions": {
            "type": "array",
            "nullable": true
          },
          "replies": {
            "type": "array",
            "nullable": true
          }
        },
        "when": [
          {
            "if": {
              "all": [
                {
                  "field": "decision",
                  "equals": "go with conditions"
                },
                {
                  "field": "conditions",
                  "empty": true
                }
              ]
            },
            "then": {
              "fields": {
                "pending": {
                  "type": "array",
                  "contains": "conditions"
                }
              }
            },
            "message": "a go with conditions that names no conditions is recorded with conditions [] and pending [\"conditions\"], and the conditions are asked for"
          },
          {
            "if": {
              "field": "decision",
              "in": [
                "go",
                "no-go"
              ]
            },
            "then": {
              "fields": {
                "conditions": {
                  "type": "array",
                  "maxItems": 0
                },
                "pending": {
                  "type": "array",
                  "maxItems": 0
                }
              }
            },
            "message": "only a go with conditions adopts conditions or leaves them pending"
          },
          {
            "if": {
              "field": "decision",
              "equals": "no-go"
            },
            "then": {
              "fields": {
                "next": {
                  "oneOf": [
                    {
                      "type": "date"
                    },
                    {
                      "enum": [
                        "to be proposed"
                      ]
                    }
                  ]
                }
              }
            },
            "else": {
              "fields": {
                "next": {
                  "enum": [
                    null
                  ]
                }
              }
            },
            "message": "next is the new date the decider gave (YYYY-MM-DD) or \"to be proposed\" on a no-go, and null otherwise"
          }
        ],
        "copiedFrom": {
          "from": "proposed_conditions",
          "to": "conditions",
          "match": "text",
          "flag": "adopted_from",
          "value": "packet",
          "also": "words"
        }
      },
      "decision": {
        "required": [
          "decision",
          "decided_by",
          "words"
        ],
        "fields": {
          "decision": {
            "type": "string",
            "nonEmpty": true
          },
          "decided_by": {
            "type": "string",
            "nonEmpty": true
          },
          "words": {
            "type": "string",
            "nonEmpty": true
          },
          "gate": {
            "type": "string",
            "nullable": true
          },
          "validated_by": {
            "type": "string",
            "nullable": true
          },
          "open_decisions": {
            "type": "array",
            "nullable": true
          },
          "replies": {
            "type": "array",
            "nullable": true
          }
        }
      },
      "retro": {
        "required": [
          "findings"
        ],
        "fields": {
          "findings": {
            "type": "object"
          },
          "gate": {
            "type": "string",
            "nullable": true
          },
          "validated_by": {
            "type": "string",
            "nullable": true
          },
          "open_decisions": {
            "type": "array",
            "nullable": true
          },
          "replies": {
            "type": "array",
            "nullable": true
          }
        }
      },
      "clarification": {
        "required": [
          "clarifies",
          "conditions",
          "decided_by",
          "words"
        ],
        "fields": {
          "clarifies": {
            "type": "object",
            "required": [
              "gate",
              "revision"
            ],
            "fields": {
              "gate": {
                "type": "string",
                "nonEmpty": true
              },
              "revision": {
                "type": "integer",
                "minimum": 1
              }
            }
          },
          "conditions": {
            "type": "array",
            "minItems": 1
          },
          "decided_by": {
            "type": "string",
            "nonEmpty": true
          },
          "words": {
            "type": "string",
            "nonEmpty": true
          },
          "validated_by": {
            "type": "string",
            "nullable": true
          },
          "open_decisions": {
            "type": "array",
            "nullable": true
          },
          "replies": {
            "type": "array",
            "nullable": true
          }
        }
      }
    }
  },
  "practice-history": {
    "typeField": "type",
    "idField": "txn",
    "refuse": [],
    "common": {
      "required": [
        "type",
        "launch",
        "at",
        "source"
      ],
      "fields": {
        "launch": {
          "type": "string",
          "nonEmpty": true
        },
        "at": {
          "type": "datetime"
        },
        "source": {
          "enum": [
            "owner",
            "relayed",
            "made-up"
          ]
        },
        "decided_by": {
          "type": "string",
          "nullable": true
        },
        "words": {
          "type": "string",
          "nullable": true
        },
        "conditions": {
          "type": "array",
          "items": {
            "type": "object",
            "required": [
              "id",
              "text",
              "owner",
              "due",
              "missing",
              "adopted_from",
              "words"
            ],
            "fields": {
              "id": {
                "type": "string",
                "nonEmpty": true
              },
              "text": {
                "type": "string",
                "nullable": true,
                "nonEmpty": true
              },
              "owner": {
                "type": "string",
                "nullable": true,
                "nonEmpty": true
              },
              "due": {
                "type": "date",
                "nullable": true
              },
              "missing": {
                "type": "array",
                "items": {
                  "enum": [
                    "text",
                    "owner",
                    "due"
                  ]
                }
              },
              "adopted_from": {
                "enum": [
                  "packet",
                  "decider"
                ]
              },
              "words": {
                "type": "string",
                "nonEmpty": true
              }
            },
            "nullsListed": {
              "fields": [
                "text",
                "owner",
                "due"
              ],
              "in": "missing"
            }
          }
        },
        "proposed_conditions": {
          "type": "array",
          "items": {
            "type": "object",
            "required": [
              "text"
            ],
            "fields": {
              "text": {
                "type": "string",
                "nonEmpty": true
              },
              "owner": {
                "type": "string",
                "nullable": true
              },
              "due": {
                "type": "date",
                "nullable": true
              }
            }
          }
        },
        "pending": {
          "type": "array",
          "items": {
            "enum": [
              "conditions"
            ]
          }
        },
        "waivers": {
          "type": "array"
        },
        "responses": {
          "type": "array"
        },
        "txn": {
          "type": "string",
          "nonEmpty": true
        }
      }
    },
    "types": {
      "week": {
        "required": [
          "week_of",
          "status"
        ],
        "fields": {
          "week_of": {
            "type": "date"
          },
          "status": {
            "type": "object",
            "required": [
              "done",
              "red",
              "amber",
              "green",
              "unvalidated"
            ],
            "fields": {
              "done": {
                "type": "array"
              },
              "red": {
                "type": "array"
              },
              "amber": {
                "type": "array"
              },
              "green": {
                "type": "array"
              },
              "unvalidated": {
                "type": "array"
              }
            }
          },
          "sent": {
            "type": "array",
            "items": {
              "type": "object",
              "required": [
                "draft",
                "revision",
                "tasks",
                "sent_on"
              ],
              "fields": {
                "draft": {
                  "type": "integer",
                  "minimum": 1
                },
                "revision": {
                  "type": "integer",
                  "minimum": 1
                },
                "tasks": {
                  "type": "array",
                  "items": {
                    "type": "string",
                    "nonEmpty": true
                  }
                },
                "sent_on": {
                  "type": "date",
                  "nullable": true
                },
                "to": {
                  "type": "string",
                  "nullable": true
                },
                "source": {
                  "enum": [
                    "owner",
                    "relayed",
                    "made-up"
                  ]
                }
              }
            }
          },
          "responses": {
            "type": "array",
            "items": {
              "type": "object",
              "required": [
                "task",
                "owner",
                "on",
                "answers"
              ],
              "fields": {
                "task": {
                  "type": "string",
                  "nonEmpty": true
                },
                "owner": {
                  "type": "string",
                  "nonEmpty": true
                },
                "on": {
                  "type": "date",
                  "nullable": true
                },
                "answers": {
                  "type": "object",
                  "nullable": true,
                  "required": [
                    "week",
                    "draft",
                    "revision"
                  ],
                  "fields": {
                    "week": {
                      "type": "date"
                    },
                    "draft": {
                      "type": "integer",
                      "minimum": 1
                    },
                    "revision": {
                      "type": "integer",
                      "minimum": 1
                    }
                  }
                },
                "source": {
                  "enum": [
                    "owner",
                    "relayed",
                    "made-up"
                  ]
                }
              }
            }
          },
          "skipped": {
            "type": "array",
            "items": {
              "type": "object",
              "required": [
                "draft"
              ]
            }
          },
          "gate": {
            "type": "string",
            "nullable": true
          },
          "validated_by": {
            "type": "string",
            "nullable": true
          },
          "open_decisions": {
            "type": "array",
            "nullable": true
          },
          "replies": {
            "type": "array",
            "nullable": true
          }
        }
      },
      "gate-decision": {
        "required": [
          "gate",
          "revision",
          "decision",
          "decided_by",
          "words",
          "conditions",
          "proposed_conditions",
          "pending",
          "next"
        ],
        "fields": {
          "gate": {
            "type": "string",
            "nonEmpty": true
          },
          "revision": {
            "type": "integer",
            "minimum": 1
          },
          "decision": {
            "enum": [
              "go",
              "go with conditions",
              "no-go"
            ]
          },
          "decided_by": {
            "type": "string",
            "nonEmpty": true
          },
          "words": {
            "type": "string",
            "nonEmpty": true
          },
          "validated_by": {
            "type": "string",
            "nullable": true
          },
          "open_decisions": {
            "type": "array",
            "nullable": true
          },
          "replies": {
            "type": "array",
            "nullable": true
          }
        },
        "when": [
          {
            "if": {
              "all": [
                {
                  "field": "decision",
                  "equals": "go with conditions"
                },
                {
                  "field": "conditions",
                  "empty": true
                }
              ]
            },
            "then": {
              "fields": {
                "pending": {
                  "type": "array",
                  "contains": "conditions"
                }
              }
            },
            "message": "a go with conditions that names no conditions is recorded with conditions [] and pending [\"conditions\"], and the conditions are asked for"
          },
          {
            "if": {
              "field": "decision",
              "in": [
                "go",
                "no-go"
              ]
            },
            "then": {
              "fields": {
                "conditions": {
                  "type": "array",
                  "maxItems": 0
                },
                "pending": {
                  "type": "array",
                  "maxItems": 0
                }
              }
            },
            "message": "only a go with conditions adopts conditions or leaves them pending"
          },
          {
            "if": {
              "field": "decision",
              "equals": "no-go"
            },
            "then": {
              "fields": {
                "next": {
                  "oneOf": [
                    {
                      "type": "date"
                    },
                    {
                      "enum": [
                        "to be proposed"
                      ]
                    }
                  ]
                }
              }
            },
            "else": {
              "fields": {
                "next": {
                  "enum": [
                    null
                  ]
                }
              }
            },
            "message": "next is the new date the decider gave (YYYY-MM-DD) or \"to be proposed\" on a no-go, and null otherwise"
          }
        ],
        "copiedFrom": {
          "from": "proposed_conditions",
          "to": "conditions",
          "match": "text",
          "flag": "adopted_from",
          "value": "packet",
          "also": "words"
        }
      },
      "decision": {
        "required": [
          "decision",
          "decided_by",
          "words"
        ],
        "fields": {
          "decision": {
            "type": "string",
            "nonEmpty": true
          },
          "decided_by": {
            "type": "string",
            "nonEmpty": true
          },
          "words": {
            "type": "string",
            "nonEmpty": true
          },
          "gate": {
            "type": "string",
            "nullable": true
          },
          "validated_by": {
            "type": "string",
            "nullable": true
          },
          "open_decisions": {
            "type": "array",
            "nullable": true
          },
          "replies": {
            "type": "array",
            "nullable": true
          }
        }
      },
      "retro": {
        "required": [
          "findings"
        ],
        "fields": {
          "findings": {
            "type": "object"
          },
          "gate": {
            "type": "string",
            "nullable": true
          },
          "validated_by": {
            "type": "string",
            "nullable": true
          },
          "open_decisions": {
            "type": "array",
            "nullable": true
          },
          "replies": {
            "type": "array",
            "nullable": true
          }
        }
      },
      "clarification": {
        "required": [
          "clarifies",
          "conditions",
          "decided_by",
          "words"
        ],
        "fields": {
          "clarifies": {
            "type": "object",
            "required": [
              "gate",
              "revision"
            ],
            "fields": {
              "gate": {
                "type": "string",
                "nonEmpty": true
              },
              "revision": {
                "type": "integer",
                "minimum": 1
              }
            }
          },
          "conditions": {
            "type": "array",
            "minItems": 1
          },
          "decided_by": {
            "type": "string",
            "nonEmpty": true
          },
          "words": {
            "type": "string",
            "nonEmpty": true
          },
          "validated_by": {
            "type": "string",
            "nullable": true
          },
          "open_decisions": {
            "type": "array",
            "nullable": true
          },
          "replies": {
            "type": "array",
            "nullable": true
          }
        }
      }
    }
  }
};

// The top-level keys every entry of each typed store carries (its shape).
export const FIELDS = {"launch-history":["type","launch","at","source","week_of","gate","revision","status","sent","responses","skipped","decision","next","decided_by","words","proposed_conditions","conditions","pending","clarifies","waivers","findings"],"practice-history":["type","launch","at","source","week_of","gate","revision","status","sent","responses","skipped","decision","next","decided_by","words","proposed_conditions","conditions","pending","clarifies","waivers","findings"]};

export function validateEntry(contract, entry, ctxArg) {
  const ctx = ctxArg || {};
  const problems = [];
  const at = (path) => (path ? path : "the entry");
  const kind = (v) => (v === null ? "null" : Array.isArray(v) ? "a list" : typeof v === "object" ? "an object" : typeof v === "string" ? "text" : typeof v);
  const DATE = /^\d{4}-\d{2}-\d{2}$/;
  const DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const isEmpty = (v) => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
  const holds = (cond, obj) => {
    if (!cond || typeof cond !== "object") return false;
    if (cond.all) return cond.all.every((c) => holds(c, obj));
    if (cond.any) return cond.any.some((c) => holds(c, obj));
    if (cond.not) return !holds(cond.not, obj);
    const v = obj ? obj[cond.field] : undefined;
    if ("equals" in cond) return same(v, cond.equals);
    if ("in" in cond) return cond.in.some((x) => same(v, x));
    if ("empty" in cond) return isEmpty(v) === Boolean(cond.empty);
    return false;
  };
  const describe = (cond) => {
    if (cond.all) return cond.all.map(describe).join(" and ");
    if (cond.any) return cond.any.map(describe).join(" or ");
    if (cond.not) return `not (${describe(cond.not)})`;
    if ("equals" in cond) return `${cond.field} is ${JSON.stringify(cond.equals)}`;
    if ("in" in cond) return `${cond.field} is one of ${cond.in.map((x) => JSON.stringify(x)).join(", ")}`;
    if ("empty" in cond) return `${cond.field} is ${cond.empty ? "empty" : "not empty"}`;
    return "a condition";
  };
  function check(rule, value, path) {
    if (!rule) return;
    if (value === null && rule.nullable) return;
    if (rule.oneOf) {
      const fits = rule.oneOf.some((r) => {
        const before = problems.length;
        check(r, value, path);
        const ok = problems.length === before;
        problems.length = before;
        return ok;
      });
      if (!fits) problems.push(`${at(path)} is ${JSON.stringify(value)}, which is none of the shapes it may take`);
      return;
    }
    const t = rule.type;
    if (t && t !== "any") {
      const ok =
        t === "string" ? typeof value === "string"
        : t === "integer" ? Number.isInteger(value)
        : t === "number" ? typeof value === "number" && Number.isFinite(value)
        : t === "boolean" ? typeof value === "boolean"
        : t === "object" ? value !== null && typeof value === "object" && !Array.isArray(value)
        : t === "array" ? Array.isArray(value)
        : t === "date" ? typeof value === "string" && DATE.test(value)
        : t === "datetime" ? typeof value === "string" && DATETIME.test(value)
        : true;
      if (!ok) {
        const want = { string: "text", integer: "a whole number", number: "a number", boolean: "true or false", object: "an object", array: "a list", date: "a date as YYYY-MM-DD", datetime: "a time as YYYY-MM-DDTHH:MM:SSZ" }[t];
        problems.push(`${at(path)} must be ${want}${rule.nullable ? " or null" : ""}, not ${kind(value)}`);
        return;
      }
    }
    if (rule.enum && !rule.enum.some((x) => same(x, value))) {
      problems.push(`${at(path)} is ${JSON.stringify(value)}; it must be one of ${rule.enum.map((x) => JSON.stringify(x)).join(", ")}`);
      return;
    }
    if (typeof value === "string") {
      if (rule.nonEmpty && !value.trim()) problems.push(`${at(path)} must not be blank`);
      if (rule.pattern && !new RegExp(`^(?:${rule.pattern})$`).test(value)) problems.push(`${at(path)} is ${JSON.stringify(value)}; it must be ${rule.patternLabel ?? `like ${rule.pattern}`}`);
    }
    if (typeof value === "number" && typeof rule.minimum === "number" && value < rule.minimum) problems.push(`${at(path)} must be at least ${rule.minimum}`);
    if (Array.isArray(value)) {
      if (typeof rule.minItems === "number" && value.length < rule.minItems) problems.push(`${at(path)} must have at least ${rule.minItems} item${rule.minItems === 1 ? "" : "s"}`);
      if (typeof rule.maxItems === "number" && value.length > rule.maxItems) problems.push(rule.maxItems === 0 ? `${at(path)} must be empty` : `${at(path)} may have at most ${rule.maxItems} items`);
      if ("contains" in rule && !value.some((x) => same(x, rule.contains))) problems.push(`${at(path)} must include ${JSON.stringify(rule.contains)}`);
      if (rule.items) value.forEach((item, i) => check(rule.items, item, `${path}[${i}]`));
    }
    if (value !== null && typeof value === "object" && !Array.isArray(value)) checkObject(rule, value, path);
  }
  function checkObject(rule, obj, path) {
    const prefix = path ? `${path}.` : "";
    for (const key of rule.required ?? []) {
      if (!(key in obj)) problems.push(`${prefix}${key} is missing`);
    }
    for (const [key, sub] of Object.entries(rule.fields ?? {})) {
      if (key in obj) check(sub, obj[key], `${prefix}${key}`);
    }
    if (rule.additional === false) {
      for (const key of Object.keys(obj)) if (!(rule.fields ?? {})[key]) problems.push(`${prefix}${key} is not a field this entry may have`);
    }
    for (const w of rule.when ?? []) {
      const branch = holds(w.if, obj) ? w.then : w.else;
      if (!branch) continue;
      const before = problems.length;
      checkObject(branch, obj, path);
      if (problems.length > before && w.message) problems.splice(before, problems.length - before, `${path ? `${path}: ` : ""}${w.message} (because ${describe(w.if)})`);
    }
    if (rule.nullsListed) {
      const { fields, in: list } = rule.nullsListed;
      const nulls = fields.filter((f) => obj[f] === null);
      const listed = Array.isArray(obj[list]) ? obj[list] : null;
      if (!listed) problems.push(`${prefix}${list} must list the fields given as null (${nulls.join(", ") || "none"})`);
      else {
        for (const f of nulls) if (!listed.includes(f)) problems.push(`${prefix}${f} is null, so ${list} must name it`);
        for (const f of listed) if (!nulls.includes(f)) problems.push(`${prefix}${list} names ${f}, but ${f} is not null`);
      }
    }
    if (rule.copiedFrom) {
      const c = rule.copiedFrom;
      const from = Array.isArray(obj[c.from]) ? obj[c.from] : [];
      const to = Array.isArray(obj[c.to]) ? obj[c.to] : [];
      const norm = (v) => (typeof v === "string" ? v.trim().toLowerCase() : JSON.stringify(v));
      const known = new Set(from.filter((x) => x && typeof x === "object").map((x) => norm(x[c.match])));
      to.forEach((item, i) => {
        if (!item || typeof item !== "object") return;
        const copied = item[c.match] !== null && item[c.match] !== undefined && known.has(norm(item[c.match]));
        const flagged = same(item[c.flag], c.value);
        const here = `${prefix}${c.to}[${i}]`;
        if (copied && !flagged) problems.push(`${here} has the same ${c.match} as one in ${c.from}, so it must say ${c.flag}: ${JSON.stringify(c.value)}; a condition the packet proposed is adopted only when the decider adopts it`);
        if (flagged && !copied) problems.push(`${here} says ${c.flag}: ${JSON.stringify(c.value)}, but no item in ${c.from} has its ${c.match}`);
        if (flagged && c.also && (typeof item[c.also] !== "string" || !item[c.also].trim())) problems.push(`${here} is adopted from ${c.from}, so ${c.also} must hold the decider's words that adopted it`);
      });
    }
  }
  if (!contract) return problems;
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return ["the entry is not one JSON object"];
  const policyMode = ctx.mode === "practice" ? "practice" : "live";
  for (const r of contract.refuse ?? []) {
    if (r.when?.mode && r.when.mode !== policyMode) continue;
    const hits = [];
    const walk = (v, path, depth) => {
      if (v === null || typeof v !== "object") return;
      if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`, depth + 1));
      if (r.field in v && r.values.some((x) => same(x, v[r.field]))) hits.push(path ? `${path}.${r.field}` : r.field);
      if (r.recursive) for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k, depth + 1);
    };
    walk(entry, "", 0);
    if (hits.length) problems.push(`${hits.join(", ")} ${hits.length === 1 ? "is" : "are"} ${r.values.map((x) => JSON.stringify(x)).join(" or ")}: ${r.why}`);
  }
  const legacyKeys = Array.isArray(ctx.legacyKeys) ? ctx.legacyKeys : [];
  const authoredTypes = Boolean(ctx.authoredTypes);
  const types = contract.types;
  const hasTypes = types && Object.keys(types).length > 0;
  const tf = contract.typeField ?? "type";
  const t = entry[tf];
  const missingType = t === undefined || t === null || t === "";
  const listed = hasTypes && typeof t === "string" ? types[t] : undefined;
  if (listed) {
    if (contract.common) check({ ...contract.common, type: "object" }, entry, "");
    check({ ...listed, type: "object" }, entry, "");
    return [...new Set(problems)];
  }
  if (hasTypes && !missingType) {
    problems.push(`${tf} is ${JSON.stringify(t)}; it must be one of ${Object.keys(types).map((x) => JSON.stringify(x)).join(", ")}`);
    return [...new Set(problems)];
  }
  if (hasTypes && missingType && legacyKeys.length) {
    for (const key of legacyKeys) if (!(key in entry)) problems.push(`${key} is missing`);
    if (contract.common) check({ ...contract.common, type: "object" }, entry, "");
    return [...new Set(problems)];
  }
  if (hasTypes && missingType && !legacyKeys.length && authoredTypes) {
    problems.push(`${tf} is missing; it must be one of ${Object.keys(types).map((x) => JSON.stringify(x)).join(", ")}`);
    return [...new Set(problems)];
  }
  if (!hasTypes && legacyKeys.length) {
    for (const key of legacyKeys) if (!(key in entry)) problems.push(`${key} is missing`);
    if (contract.common) check({ ...contract.common, type: "object" }, entry, "");
    return [...new Set(problems)];
  }
  if (!hasTypes) {
    for (const key of legacyKeys) if (!(key in entry)) problems.push(`${key} is missing`);
    if (contract.common) check({ ...contract.common, type: "object" }, entry, "");
    return [...new Set(problems)];
  }
  if (hasTypes && missingType && !legacyKeys.length && !authoredTypes) {
    if (contract.common) check({ ...contract.common, type: "object" }, entry, "");
    return [...new Set(problems)];
  }
  return [...new Set(problems)];
}
