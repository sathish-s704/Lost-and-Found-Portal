# Admin dashboard API

## Request

Set `baseUrl` to the backend origin and sign in through the existing
`POST {{baseUrl}}/api/auth/login` using an account whose current PostgreSQL
role is `admin`. Postman's cookie jar will send the existing HTTP-only login
cookie.

Send `GET {{baseUrl}}/api/admin/dashboard`. The route uses the existing
authentication and database-backed admin authorization middleware.

## Postman test

Add this to the request's Tests / Post-response script:

```javascript
pm.test("Admin dashboard returns statistics and recent records", function () {
    pm.response.to.have.status(200);
    const body = pm.response.json();
    pm.expect(body.success).to.eql(true);

    const expectedCounts = [
        "total_users",
        "total_reported_items",
        "total_lost_items",
        "total_found_items",
        "pending_items",
        "approved_items",
        "rejected_items",
        "returned_items",
        "total_claims",
        "pending_claims",
        "approved_claims",
        "rejected_claims"
    ];

    expectedCounts.forEach(function (key) {
        pm.expect(body.dashboard[key]).to.be.a("number");
        pm.expect(body.dashboard[key]).to.be.at.least(0);
    });

    pm.expect(body.recent.item_reports).to.be.an("array");
    pm.expect(body.recent.claims).to.be.an("array");
    pm.expect(body.recent.users).to.be.an("array");
});
```

Clear the backend cookie and repeat the request to verify it returns `401`.
Sign in as a normal user and repeat to verify it returns `403`.

## Sample response

```json
{
  "success": true,
  "message": "Admin dashboard retrieved successfully",
  "dashboard": {
    "total_users": 120,
    "total_items": 85,
    "total_reported_items": 85,
    "total_lost_items": 42,
    "total_found_items": 43,
    "pending_items": 12,
    "approved_items": 50,
    "rejected_items": 15,
    "returned_items": 8,
    "total_claims": 30,
    "pending_claims": 9,
    "approved_claims": 14,
    "rejected_claims": 7
  },
  "recent": {
    "item_reports": [
      {
        "id": 205,
        "title": "Blue backpack",
        "type": "lost",
        "category": "Bags",
        "location": "Library",
        "status": "pending",
        "date_occurred": "2026-12-22",
        "reported_by": 14,
        "created_at": "2026-12-23T09:30:00.000Z"
      }
    ],
    "claims": [
      {
        "id": 72,
        "item_id": 188,
        "claimed_by": 23,
        "proof_description": "Identifying details for the item.",
        "status": "pending",
        "reviewed_by": null,
        "created_at": "2026-12-23T09:15:00.000Z",
        "item_title": "Black wallet",
        "claimant_name": "Jordan Lee",
        "reviewer_name": null
      }
    ],
    "users": [
      {
        "id": 120,
        "name": "Alex Morgan",
        "email": "alex@example.com",
        "role": "user",
        "created_at": "2026-12-23T08:45:00.000Z"
      }
    ]
  }
}
```

Counts are examples; actual values depend on the database. The recent lists
return at most five records each.

## Frontend use

Use the `dashboard` object to populate summary cards (for example, registered
users, reported items, pending items, returned items, and claims by status).
Render `recent.item_reports`, `recent.claims`, and `recent.users` as separate
tables. Each list is ordered newest-first and capped at five records. Refresh
the endpoint after moderation actions to update cards and tables together.
