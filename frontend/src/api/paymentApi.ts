import { createApi } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs } from "@reduxjs/toolkit/query";
import { getAccessToken } from "@/lib/apollo";

// Types
export interface SubscriptionPlan {
  id: string;
  code: string;
  name: string;
  description?: string;
  priceTND: number;
  durationDays: number;
  features: string[];
  isActive: boolean;
  createdAt: string;
}

export interface UserSubscription {
  id: string;
  plan: SubscriptionPlan;
  status: "ACTIVE" | "EXPIRED" | "CANCELLED" | "PENDING";
  startedAt: string;
  expiresAt: string;
  autoRenew: boolean;
  daysRemaining: number;
  createdAt: string;
}

export interface PaymentInitiation {
  paymentId: string;
  redirectUrl: string;
  gatewayTransactionId: string;
}

export type PaymentGateway = "CLICTOPAY" | "KONNECT" | "FLOUSI";

export interface InitiatePaymentInput {
  planId: string;
  gateway: PaymentGateway;
  couponCode?: string;
}

// GraphQL queries and mutations
const SUBSCRIPTION_PLANS_QUERY = `
  query SubscriptionPlans {
    subscriptionPlans {
      id
      code
      name
      description
      priceTND
      durationDays
      features
      isActive
    }
  }
`;

const MY_SUBSCRIPTION_QUERY = `
  query MySubscription {
    mySubscription {
      id
      plan {
        id
        code
        name
        description
        priceTND
        durationDays
        features
        isActive
      }
      status
      startedAt
      expiresAt
      autoRenew
      daysRemaining
    }
  }
`;

const INITIATE_PAYMENT_MUTATION = `
  mutation InitiatePayment($input: InitiatePaymentInput!) {
    initiatePayment(input: $input) {
      paymentId
      redirectUrl
      gatewayTransactionId
    }
  }
`;

const VALIDATE_COUPON_QUERY = `
  query ValidateCoupon($code: String!) {
    validateCoupon(code: $code) {
      id
      code
      discountType
      discountValue
      isValid
      expiresAt
    }
  }
`;

export interface Coupon {
  id: string;
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  isValid: boolean;
  expiresAt?: string;
}

// Custom GraphQL base query that uses fetch directly
const graphqlBaseQuery: BaseQueryFn<FetchArgs, unknown, unknown> = async (
  args
) => {
  const graphqlUrl =
    process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql";

  try {
    const token = typeof window !== "undefined" ? getAccessToken() : null;
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(graphqlUrl, {
      method: "POST",
      headers,
      credentials: "include",
      body: JSON.stringify(args.body),
    });

    const data = await response.json();
    return { data };
  } catch (error) {
    return {
      error: {
        status: "FETCH_ERROR",
        error: String(error),
      },
    };
  }
};

// GraphQL response type with error handling
interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

export const paymentApi = createApi({
  reducerPath: "paymentApi",
  baseQuery: graphqlBaseQuery,
  tagTypes: ["Subscription", "Payment"],
  endpoints: (builder) => ({
    // Get all subscription plans
    getSubscriptionPlans: builder.query<SubscriptionPlan[], void>({
      query: () => ({
        url: "",
        method: "POST",
        body: {
          query: SUBSCRIPTION_PLANS_QUERY,
        },
      }),
      transformResponse: (
        response: GraphQLResponse<{ subscriptionPlans: SubscriptionPlan[] }>
      ) => {
        if (response.errors?.length) {
          throw new Error(response.errors[0].message);
        }
        return response.data?.subscriptionPlans ?? [];
      },
      providesTags: ["Subscription"],
    }),

    // Get current user's subscription
    getMySubscription: builder.query<UserSubscription | null, void>({
      query: () => ({
        url: "",
        method: "POST",
        body: {
          query: MY_SUBSCRIPTION_QUERY,
        },
      }),
      transformResponse: (
        response: GraphQLResponse<{ mySubscription: UserSubscription | null }>
      ) => {
        if (response.errors?.length) {
          throw new Error(response.errors[0].message);
        }
        return response.data?.mySubscription ?? null;
      },
      providesTags: ["Subscription"],
    }),

    // Initiate a payment to ClicToPay
    initiatePayment: builder.mutation<PaymentInitiation, InitiatePaymentInput>({
      query: (input) => ({
        url: "",
        method: "POST",
        body: {
          query: INITIATE_PAYMENT_MUTATION,
          variables: { input },
        },
      }),
      transformResponse: (
        response: GraphQLResponse<{ initiatePayment: PaymentInitiation }>
      ) => {
        if (response.errors?.length) {
          throw new Error(response.errors[0].message);
        }
        if (!response.data?.initiatePayment) {
          throw new Error("Failed to initiate payment");
        }
        return response.data.initiatePayment;
      },
      invalidatesTags: ["Payment"],
    }),

    // Validate a coupon code
    validateCoupon: builder.query<Coupon | null, string>({
      query: (code) => ({
        url: "",
        method: "POST",
        body: {
          query: VALIDATE_COUPON_QUERY,
          variables: { code },
        },
      }),
      transformResponse: (
        response: GraphQLResponse<{ validateCoupon: Coupon | null }>
      ) => {
        if (response.errors?.length) {
          throw new Error(response.errors[0].message);
        }
        return response.data?.validateCoupon ?? null;
      },
    }),
  }),
});

export const {
  useGetSubscriptionPlansQuery,
  useGetMySubscriptionQuery,
  useInitiatePaymentMutation,
  useLazyValidateCouponQuery,
} = paymentApi;
