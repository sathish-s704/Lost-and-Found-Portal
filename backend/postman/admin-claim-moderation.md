# Admin claim moderation Postman tests

Set `baseUrl` to the backend origin. Sign in through the existing
`POST {{baseUrl}}/api/auth/login` using an account whose current PostgreSQL role
is `admin`; the login cookie is used by these requests. All endpoints are under
the admin router and require authentication plus the database-backed admin
check.

## View all claims

Send `GET {{baseUrl}}/api/admin/claims`.

```javascript
pm.test("Admin receives all claim statuses", function () {
    pm.response.to.have.status(200);
    const body = pm.response.json();
    pm.expect(body.claims).to.be.an("array");
    body.claims.forEach(function (claim) {
        pm.expect(["pending", "approved", "rejected"]).to.include(claim.status);
    });
});
```

## Approve a pending claim

Send `PATCH {{baseUrl}}/api/admin/claims/{{pendingClaimId}}/approve` for a
pending claim.

```javascript
pm.test("Pending claim approval returns approved status", function () {
    pm.response.to.have.status(200);
    const body = pm.response.json();
    pm.expect(body.claim.status).to.eql("approved");
    pm.expect(body.claim.reviewed_by).to.be.a("number");
    pm.expect(body.item.status).to.eql("returned");
    pm.expect(body.competingClaimsRejected).to.be.a("number");
});
```

## Reject a pending claim

Send `PATCH {{baseUrl}}/api/admin/claims/{{pendingClaimId}}/reject`.

```javascript
pm.test("Pending claim rejection is recorded", function () {
    pm.response.to.have.status(200);
    const claim = pm.response.json().claim;
    pm.expect(claim.status).to.eql("rejected");
    pm.expect(claim.reviewed_by).to.be.a("number");
});
```

## Duplicate review

After approving or rejecting a claim, send the same review request again.

```javascript
pm.test("A claim can only be reviewed once", function () {
    pm.response.to.have.status(409);
});
```

## Competing claims for one item

Set `competingClaimId1` and `competingClaimId2` to two pending claims for the
same item. Send these two requests at the same time from separate Postman tabs:

- `PATCH {{baseUrl}}/api/admin/claims/{{competingClaimId1}}/approve`
- `PATCH {{baseUrl}}/api/admin/claims/{{competingClaimId2}}/approve`

Each response should be either the winning approval (`200`) or a conflict
(`409`) if the other request acquired the item lock first:

```javascript
pm.test("Only one competing approval wins", function () {
    pm.expect([200, 409]).to.include(pm.response.code);
});
```

After both requests finish, send `GET {{baseUrl}}/api/admin/claims` and verify
the selected item's claims:

```javascript
pm.test("The item has one approved claim and no pending competitors", function () {
    pm.response.to.have.status(200);
    const itemId = Number(pm.environment.get("competingItemId"));
    const matchingClaims = pm.response.json().claims.filter(function (claim) {
        return claim.item_id === itemId;
    });

    pm.expect(matchingClaims.filter(function (claim) {
        return claim.status === "approved";
    })).to.have.lengthOf(1);
    pm.expect(matchingClaims.filter(function (claim) {
        return claim.status === "pending";
    })).to.have.lengthOf(0);
});
```

To confirm authorization responses, clear the backend cookie and call any admin
endpoint for `401`; sign in as a normal user and repeat for `403`.
