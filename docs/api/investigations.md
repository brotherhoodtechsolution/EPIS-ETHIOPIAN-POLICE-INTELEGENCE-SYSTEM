# Investigation API (development preview)

The NestJS API exposes a local, synthetic-data-only investigation workflow.

Base path: `/v1/api/investigations`

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | List investigations in the current server process |
| POST | `/` | Create an investigation |
| GET | `/:id` | Read one investigation |
| POST | `/:id/tasks` | Add an assigned task |
| PATCH | `/:id/tasks/:taskId` | Set a task status to `OPEN` or `COMPLETE` |
| POST | `/:id/events` | Append a human-entered activity note |

## Example requests

Create an investigation:

```powershell
$body = @{
  title = "Demonstration document review"
  caseReference = "EPIS-DEMO-014"
  leadStaffId = "STAFF-DEMO-01"
  objective = "Review the completeness of synthetic sample documentation."
} | ConvertTo-Json

$created = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:3000/v1/api/investigations" -ContentType "application/json" -Body $body
$created.item
```

List records:

```powershell
Invoke-RestMethod "http://127.0.0.1:3000/v1/api/investigations"
```

Add a task (replace the ID with the returned investigation ID):

```powershell
$task = @{ title = "Check document references"; assignedStaffId = "STAFF-DEMO-02" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:3000/v1/api/investigations/$($created.item.id)/tasks" -ContentType "application/json" -Body $task
```

## Important limitations

- The current repository adapter stores records in process memory. Data is lost when the server restarts.
- This API is not authenticated and does not establish an operator identity or organization scope.
- The API does not write to PostgreSQL and does not create tamper-evident audit events.
- Use synthetic sample data only. Do not submit real case, personnel, evidence, or personal information.
- Do not expose this development API to a network or use it for operational police work.

Before operational use, replace the process-memory adapter with a PostgreSQL repository using authenticated identity, server-derived organization scope, transaction-local row-level security, authorization checks, append-only audit integration, approved encryption and retention controls, and security testing.
