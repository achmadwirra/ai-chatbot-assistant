# Auth Architecture - Token Refresh Strategy

## Overview
The application uses a JWT-based authentication system with short-lived Access Tokens and longer-lived Refresh Tokens stored in HTTP-only cookies.

## Client-Side Implementation
To ensure a seamless user experience, we implement an automatic token refresh mechanism using Axios Interceptors.

### Axios Interceptor Logic
1.  **Request Interceptor**:
    -   Attach the Access Token to the `Authorization` header for every request.
2.  **Response Interceptor**:
    -   If a request fails with a `401 Unauthorized` error:
        -   Attempt to call the `/auth/refresh` endpoint.
        -   If refresh succeeds:
            -   Update the stored Access Token.
            -   Retry the original failed request with the new token.
        -   If refresh fails (e.g., Refresh Token expired):
            -   Redirect the user to the Login page.
            -   Clear local auth state.

## Security Considerations
-   **Access Tokens**: Stored in memory (or short-lived local storage) to mitigate XSS.
-   **Refresh Tokens**: Stored in `HttpOnly`, `Secure`, and `SameSite=Strict` cookies to prevent XSS and CSRF.
-   **CSRF Protection**: Use specialized headers or tokens if cookies are used for authentication.
