
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// Get the correct storage key according to login type
const getStorageKey = (type, key) => `${type}_${key}`;

export const AuthProvider = ({ children }) => {

    // Each browser tab maintains its own login type
    const [authType, setAuthType] = useState(
        () => sessionStorage.getItem("authType") || "customer"
    );

    const [user, setUser] = useState(() => {
        const type = sessionStorage.getItem("authType") || "customer";

        try {
            return JSON.parse(
                localStorage.getItem(getStorageKey(type, "user"))
            ) || null;
        } catch {
            return null;
        }
    });

    const [token, setToken] = useState(() => {
        const type = sessionStorage.getItem("authType") || "customer";

        return localStorage.getItem(
            getStorageKey(type, "token")
        ) || null;
    });

    // Login
    // accountType can be "admin" or "customer"
    const login = (userData, accessToken, accountType = "customer") => {

        const type = accountType.toLowerCase();

        setAuthType(type);
        setUser(userData);
        setToken(accessToken);

        // Save login type for this browser tab
        sessionStorage.setItem("authType", type);

        // Save account data separately
        localStorage.setItem(
            getStorageKey(type, "user"),
            JSON.stringify(userData)
        );

        localStorage.setItem(
            getStorageKey(type, "token"),
            accessToken
        );
    };

   // Logout
const logout = () => {

    // Remove current account data
    localStorage.removeItem(
        getStorageKey(authType, "user")
    );

    localStorage.removeItem(
        getStorageKey(authType, "token")
    );

    // Clear current tab session
    sessionStorage.removeItem("authType");

    // Reset React state
    setUser(null);
    setToken(null);
    setAuthType("customer");
};

    // Check user role
    const hasRole = (roles = []) => {

        const userRoles = user?.roles || [];

        const roleList = Array.isArray(roles)
            ? roles
            : [roles];

        const userRoleNames = userRoles.map((role) => {
            return typeof role === "string"
                ? role
                : role?.name;
        });

        return roleList.some(role =>
            userRoleNames.some(
                userRole =>
                    userRole?.toLowerCase() === role?.toLowerCase()
            )
        );
    };

    // Check user permission
    const hasPermission = (permission) => {

        const permissions = user?.permissions || [];

        return permissions.some(item => {

            const permissionName =
                typeof item === "string"
                    ? item
                    : item?.name;

            return permissionName === permission;
        });
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                authType,
                isAuthenticated: !!(token && user),
                login,
                logout,
                hasRole,
                hasPermission
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
