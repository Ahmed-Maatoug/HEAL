import { useEffect, useMemo, useState, useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setSession, clearSession, setUser } from "@/store/slices/authSlice";
import {
  setTokens,
  clearTokens,
  getAccessToken,
  getRefreshToken,
} from "@/lib/apollo";

// GraphQL fetch helper
async function graphqlFetch<T>(
  query: string,
  variables?: Record<string, unknown>,
  token?: string | null
): Promise<T> {
  const response = await fetch(
    process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ query, variables }),
    }
  );

  const result = await response.json();

  if (result.errors) {
    throw new Error(result.errors[0]?.message || "GraphQL error");
  }

  return result.data;
}

// Types
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profilePictureUrl?: string;
  role: string;
  status: string;
}

interface AuthPayload {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: User;
}

interface LoginInput {
  email: string;
  password: string;
}

interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, accessToken, isAuthenticated, isBootstrapping } =
    useAppSelector((state) => state.auth);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state from stored tokens
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = getAccessToken();
        const storedRefreshToken = getRefreshToken();

        if (storedToken) {
          dispatch(setSession({ accessToken: storedToken }));

          // Fetch current user
          try {
            const data = await graphqlFetch<{ me: User }>(
              `query Me {
                me {
                  id
                  email
                  firstName
                  lastName
                  profilePictureUrl
                  role
                  status
                }
              }`,
              undefined,
              storedToken
            );

            if (data?.me) {
              dispatch(setUser(data.me));
            }
          } catch {
            // Token might be expired, try refreshing
            if (storedRefreshToken) {
              try {
                const refreshData = await graphqlFetch<{ refreshToken: AuthPayload }>(
                  `mutation RefreshToken($refreshToken: String!) {
                    refreshToken(refreshToken: $refreshToken) {
                      accessToken
                      refreshToken
                      user {
                        id
                        email
                        firstName
                        lastName
                        profilePictureUrl
                        role
                        status
                      }
                    }
                  }`,
                  { refreshToken: storedRefreshToken }
                );

                if (refreshData?.refreshToken) {
                  const { accessToken: newAccessToken, refreshToken: newRefreshToken, user: refreshedUser } =
                    refreshData.refreshToken;
                  setTokens(newAccessToken, newRefreshToken);
                  dispatch(setSession({ accessToken: newAccessToken }));
                  dispatch(setUser(refreshedUser));
                }
              } catch {
                clearTokens();
                dispatch(clearSession());
              }
            } else {
              clearTokens();
              dispatch(clearSession());
            }
          }
        } else {
          dispatch(clearSession());
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
        clearTokens();
        dispatch(clearSession());
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, [dispatch]);

  // Login with email/password
  const login = useCallback(
    async (credentials: LoginInput) => {
      const data = await graphqlFetch<{ login: AuthPayload }>(
        `mutation Login($input: LoginInput!) {
          login(input: $input) {
            accessToken
            refreshToken
            expiresAt
            user {
              id
              email
              firstName
              lastName
              profilePictureUrl
              role
              status
            }
          }
        }`,
        { input: credentials }
      );

      if (!data?.login) {
        throw new Error("Login failed");
      }

      const { accessToken: newToken, refreshToken, user: loggedInUser } = data.login;

      setTokens(newToken, refreshToken);
      dispatch(setSession({ accessToken: newToken }));
      dispatch(setUser(loggedInUser));

      return data.login;
    },
    [dispatch]
  );

  // Register new user
  const register = useCallback(
    async (input: RegisterInput) => {
      const data = await graphqlFetch<{ register: AuthPayload }>(
        `mutation Register($input: RegisterInput!) {
          register(input: $input) {
            accessToken
            refreshToken
            expiresAt
            user {
              id
              email
              firstName
              lastName
              profilePictureUrl
              role
              status
            }
          }
        }`,
        { input }
      );

      if (!data?.register) {
        throw new Error("Registration failed");
      }

      const { accessToken: newToken, refreshToken, user: registeredUser } = data.register;

      setTokens(newToken, refreshToken);
      dispatch(setSession({ accessToken: newToken }));
      dispatch(setUser(registeredUser));

      return data.register;
    },
    [dispatch]
  );

  // Logout
  const logout = useCallback(async () => {
    try {
      const token = getAccessToken();
      if (token) {
        await graphqlFetch(
          `mutation Logout { logout }`,
          undefined,
          token
        );
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      clearTokens();
      dispatch(clearSession());
    }
  }, [dispatch]);

  // Logout from all devices
  const logoutAll = useCallback(async () => {
    await logout();
  }, [logout]);

  // Refetch user data
  const refetchUser = useCallback(async () => {
    const token = getAccessToken();
    if (!token) return null;

    const data = await graphqlFetch<{ me: User }>(
      `query Me {
        me {
          id
          email
          firstName
          lastName
          profilePictureUrl
          role
          status
        }
      }`,
      undefined,
      token
    );

    if (data?.me) {
      dispatch(setUser(data.me));
    }
    return data?.me;
  }, [dispatch]);

  const resolvedUser = useMemo(() => user, [user]);

  return {
    user: resolvedUser as User | null,
    accessToken,
    isAuthenticated,
    isBootstrapping: isLoading || isBootstrapping,
    isLoading,
    login,
    register,
    logout,
    logoutAll,
    refetchUser,
  };
}
