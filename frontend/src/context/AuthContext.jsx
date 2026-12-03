
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || null;
        } catch {
            return null;
        }
    });

    const [token, setToken] = useState(
        () => localStorage.getItem("token") || null
    );

    // Login
    const login = (userData, accessToken) => {

        setUser(userData);
        setToken(accessToken);

        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem("token", accessToken);
    };

    // Logout
    const logout = () => {

        setUser(null);
        setToken(null);

        localStorage.removeItem("user");
        localStorage.removeItem("token");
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
