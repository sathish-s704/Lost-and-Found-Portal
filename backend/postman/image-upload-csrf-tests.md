# Image upload CSRF Postman tests

The item image upload endpoint validates the `Origin` or, if absent, the
`Referer` before authentication, item ownership checks, file parsing, or
Cloudinary uploads. Set `baseUrl` and `frontendOrigin` to values in the
backend's `FRONTEND_ORIGINS` configuration.

## Untrusted origin

Send `POST {{baseUrl}}/api/items/{{itemId}}/images` with the valid login cookie,
an image in the `images` form-data field, and this header:

```text
Origin: https://attacker.example
```

Tests:

```javascript
pm.test("Untrusted upload origin is rejected", function () {
    pm.response.to.have.status(403);
    pm.expect(pm.response.json().message).to.eql(
        "Request origin is not allowed"
    );
});
```

The origin middleware runs before the upload parser, so the rejected request
does not upload files to Cloudinary or write image records.

## Configured frontend origin

Repeat with a valid user cookie, an item owned by that user, a valid image, and
the allowlisted header:

```text
Origin: {{frontendOrigin}}
```

The request should continue through the existing authentication, ownership,
file validation, and Cloudinary flow. Assert the existing upload success status
and response shape; this check does not change those behaviors.

## Missing or invalid origin

When both `Origin` and `Referer` are missing, or when the `Referer` is malformed
or untrusted, the route returns `403` before upload processing. A trusted
`Referer` is accepted when `Origin` is not present.
