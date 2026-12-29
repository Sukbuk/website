# Engagement brief token contract

The public site and private studio share the versioned `b1.` token format. A token encodes only
persona, situation, capability and platform IDs. It must never contain names, contact details,
free-text notes, client data, pricing or other sensitive information.

The compact JSON payload is:

```json
["persona-id-or-null", "situation-id-or-null", ["capability-id"], ["platform-id"]]
```

IDs use lowercase kebab-case. Capability IDs are required (1–12); persona and situation are
optional; platform IDs are optional (0–12). Each ID is at most 48 characters. Lists are
deduplicated and sorted before encoding. The prefix is the format version; incompatible changes
must use a new prefix.

Golden vector (duplicated in both repositories' codec tests):

```text
b1.WyJkZXNpZ24tdGVjaG5vbG9neS1sZWFkIiwicmV2aXQtZGF0YS1yZWVudHJ5IixbImF1dG9tYXRpb24taW50ZWdyYXRpb24iLCJtb2RlbC1kYXRhIl0sWyJhcHMiLCJyZXZpdCJdXQ
```
