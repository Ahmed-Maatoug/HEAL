import { baseApi } from "./baseApi";

// GraphQL endpoint (not under /v1)
const GRAPHQL_URL =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "") + "/graphql";

// ============================================
// TYPES
// ============================================

export type LeaderboardPeriod = "monthly" | "all_time";
export type LeaderboardScope = "faculty" | "national";
export type Faculty = "FM_TUNIS" | "FM_MONASTIR" | "FM_SOUSSE" | "FM_SFAX";

export type BadgeType = "FACULTY_CHAMPION" | "NATIONAL_LEGEND" | "TITAN_OF_MEDICINE";

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  faculty?: string;
  totalStars: number;
  rank?: number; // Nullable - only shown for top N
  isCurrentUser: boolean;
  badges: string[];
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  totalCount: number;
  currentUserEntry?: LeaderboardEntry;
  scope: "faculty" | "national";
  faculty?: string;
}

export interface UserBadge {
  id: string;
  badgeType: BadgeType;
  periodStart: string;
  rankPosition: number;
  starsEarned: number;
  awardedAt: string;
}

export interface UserRankInfo {
  totalStars: number;
  facultyMonthlyRank?: number;
  facultyAllTimeRank?: number;
  nationalMonthlyRank?: number;
  nationalAllTimeRank?: number;
  monthlyStars: number;
  faculty: string;
  badges: UserBadge[];
  privacyMode: boolean;
}

export interface StarTransaction {
  id: string;
  amount: number;
  sourceType: string;
  sourceName?: string;
  createdAt: string;
}

export interface StarAwardEvent {
  userId: string;
  amount: number;
  newTotal: number;
  sourceType: string;
  sourceName?: string;
  animate: boolean;
}

// ============================================
// CONSTANTS
// ============================================

export const FACULTY_LABELS: Record<Faculty, string> = {
  FM_TUNIS: "FM Tunis",
  FM_MONASTIR: "FM Monastir",
  FM_SOUSSE: "FM Sousse",
  FM_SFAX: "FM Sfax",
};

export const PERIOD_LABELS: Record<LeaderboardPeriod, string> = {
  monthly: "This Month",
  all_time: "All Time",
};

export const BADGE_INFO: Record<BadgeType, { name: string; emoji: string; color: string }> = {
  FACULTY_CHAMPION: { name: "Faculty Champion", emoji: "🏆", color: "#3b82f6" },
  NATIONAL_LEGEND: { name: "National Legend", emoji: "👑", color: "#ef4444" },
  TITAN_OF_MEDICINE: { name: "Titan of Medicine", emoji: "⚕️", color: "#8b5cf6" },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

export function formatStars(stars: number): string {
  if (stars >= 1000000) return `${(stars / 1000000).toFixed(1)}M`;
  if (stars >= 1000) return `${(stars / 1000).toFixed(1)}K`;
  return stars.toString();
}

export function getRankMedal(rank: number): string | null {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return null;
}

// ============================================
// MOCK DATA FOR DEMO/SHOWCASE
// ============================================

const MOCK_LEADERBOARD_ENTRIES: LeaderboardEntry[] = [
  { userId: "1", displayName: "Youssef Benali", totalStars: 2847, rank: 1, isCurrentUser: false, badges: ["TITAN_OF_MEDICINE", "DAILY_GRINDER"] },
  { userId: "2", displayName: "Fatima Zahra", totalStars: 2651, rank: 2, isCurrentUser: false, badges: ["WEEK_WARRIOR", "DAILY_GRINDER"] },
  { userId: "3", displayName: "Mohamed Alaoui", totalStars: 2489, rank: 3, isCurrentUser: false, badges: ["DAILY_GRINDER"] },
  { userId: "4", displayName: "Sarah Idrissi", totalStars: 2312, rank: 4, isCurrentUser: false, badges: ["WEEK_WARRIOR"] },
  { userId: "5", displayName: "Amine Tazi", totalStars: 2198, rank: 5, isCurrentUser: false, badges: ["DAILY_GRINDER"] },
  { userId: "6", displayName: "Khadija Amrani", totalStars: 2045, rank: 6, isCurrentUser: false, badges: [] },
  { userId: "7", displayName: "Omar Fassi", totalStars: 1923, rank: 7, isCurrentUser: false, badges: ["DAILY_GRINDER"] },
  { userId: "8", displayName: "Imane Bennani", totalStars: 1856, rank: 8, isCurrentUser: false, badges: [] },
  { userId: "9", displayName: "Rachid Ouazzani", totalStars: 1742, rank: 9, isCurrentUser: false, badges: ["WEEK_WARRIOR"] },
  { userId: "10", displayName: "Nadia Chakir", totalStars: 1689, rank: 10, isCurrentUser: false, badges: [] },
  { userId: "11", displayName: "Hamza Slaoui", totalStars: 1578, rank: 11, isCurrentUser: false, badges: ["DAILY_GRINDER"] },
  { userId: "12", displayName: "Layla Berrada", totalStars: 1456, rank: 12, isCurrentUser: false, badges: [] },
  { userId: "13", displayName: "Karim Senhaji", totalStars: 1389, rank: 13, isCurrentUser: false, badges: [] },
  { userId: "14", displayName: "Salma Hajji", totalStars: 1267, rank: 14, isCurrentUser: false, badges: ["DAILY_GRINDER"] },
  { userId: "15", displayName: "Adil Chraibi", totalStars: 1198, rank: 15, isCurrentUser: false, badges: [] },
];

const MOCK_CURRENT_USER: LeaderboardEntry = {
  userId: "current",
  displayName: "You",
  totalStars: 1423,
  rank: 13,
  isCurrentUser: true,
  badges: ["DAILY_GRINDER"],
};

const MOCK_USER_RANK_INFO: UserRankInfo = {
  totalStars: 1423,
  facultyMonthlyRank: 8,
  facultyAllTimeRank: 24,
  nationalMonthlyRank: 45,
  nationalAllTimeRank: 156,
  monthlyStars: 1023,
  faculty: "FM_TUNIS",
  badges: [],
  privacyMode: false,
};

// ============================================
// GRAPHQL QUERIES
// ============================================

const GET_FACULTY_LEADERBOARD = `
  query GetFacultyLeaderboard($faculty: Faculty!, $period: LeaderboardPeriod!, $limit: Int, $offset: Int) {
    getFacultyLeaderboard(faculty: $faculty, period: $period, limit: $limit, offset: $offset) {
      entries {
        userId
        displayName
        avatarUrl
        faculty
        totalStars
        rank
        isCurrentUser
        badges
      }
      totalCount
      currentUserEntry {
        userId
        displayName
        avatarUrl
        faculty
        totalStars
        rank
        isCurrentUser
        badges
      }
      scope
      faculty
    }
  }
`;

const GET_NATIONAL_LEADERBOARD = `
  query GetNationalLeaderboard($period: LeaderboardPeriod!, $limit: Int, $offset: Int) {
    getNationalLeaderboard(period: $period, limit: $limit, offset: $offset) {
      entries {
        userId
        displayName
        avatarUrl
        faculty
        totalStars
        rank
        isCurrentUser
        badges
      }
      totalCount
      currentUserEntry {
        userId
        displayName
        avatarUrl
        faculty
        totalStars
        rank
        isCurrentUser
        badges
      }
      scope
    }
  }
`;

const GET_USER_RANK_AND_STARS = `
  query GetUserRankAndStars {
    getUserRankAndStars {
      totalStars
      facultyMonthlyRank
      facultyAllTimeRank
      nationalMonthlyRank
      nationalAllTimeRank
      monthlyStars
      faculty
      badges {
        id
        badgeType
        periodStart
        rankPosition
        starsEarned
        awardedAt
      }
      privacyMode
    }
  }
`;

const GET_USER_BADGES = `
  query GetUserBadges {
    getUserBadges {
      id
      badgeType
      periodStart
      rankPosition
      starsEarned
      awardedAt
    }
  }
`;

const GET_STAR_HISTORY = `
  query GetStarHistory($limit: Int) {
    getStarHistory(limit: $limit) {
      id
      amount
      sourceType
      sourceName
      createdAt
    }
  }
`;

const UPDATE_PRIVACY_MODE = `
  mutation UpdatePrivacyMode($anonymous: Boolean!) {
    updatePrivacyMode(anonymous: $anonymous)
  }
`;

// ============================================
// API ENDPOINTS
// ============================================

export const gamificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get faculty leaderboard (top 20 per faculty)
    getFacultyLeaderboard: builder.query<
      LeaderboardResponse,
      { faculty: Faculty; period: LeaderboardPeriod; limit?: number; offset?: number }
    >({
      async queryFn({ faculty, period, limit = 20, offset = 0 }, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: GET_FACULTY_LEADERBOARD,
              variables: { faculty, period, limit, offset },
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as { data?: { getFacultyLeaderboard: LeaderboardResponse } };
          const data = response.data?.getFacultyLeaderboard;

          if (!data) {
            return { error: { status: "CUSTOM_ERROR", error: "No data received" } };
          }

          return { data };
        } catch (error) {
          return { error: { status: "FETCH_ERROR", error: String(error) } };
        }
      },
      providesTags: (result, error, { faculty, period }) => [
        { type: "Leaderboard" as const, id: `faculty-${faculty}-${period}` },
        "Leaderboard",
      ],
    }),

    // Get national leaderboard (top 50 across all faculties)
    getNationalLeaderboard: builder.query<
      LeaderboardResponse,
      { period: LeaderboardPeriod; limit?: number; offset?: number }
    >({
      async queryFn({ period, limit = 50, offset = 0 }, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: GET_NATIONAL_LEADERBOARD,
              variables: { period, limit, offset },
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as { data?: { getNationalLeaderboard: LeaderboardResponse } };
          const data = response.data?.getNationalLeaderboard;

          if (!data) {
            return { error: { status: "CUSTOM_ERROR", error: "No data received" } };
          }

          return { data };
        } catch (error) {
          return { error: { status: "FETCH_ERROR", error: String(error) } };
        }
      },
      providesTags: (result, error, { period }) => [
        { type: "Leaderboard" as const, id: `national-${period}` },
        "Leaderboard",
      ],
    }),

    // Get user's rank and stars for header stats pill
    getUserRankAndStars: builder.query<UserRankInfo, void>({
      async queryFn(_arg, _queryApi, _extraOptions, fetchWithBQ) {
        try {
          const result = await fetchWithBQ({
            url: GRAPHQL_URL,
            method: "POST",
            body: {
              query: GET_USER_RANK_AND_STARS,
            },
          });

          if (result.error) {
            // Return mock data on error
            return { data: MOCK_USER_RANK_INFO };
          }

          const response = result.data as { data?: { getUserRankAndStars: UserRankInfo } };
          const data = response.data?.getUserRankAndStars;

          // Return mock data if no real data available
          if (!data || data.totalStars === 0) {
            return { data: MOCK_USER_RANK_INFO };
          }

          return { data };
        } catch {
          // Return mock data on any error
          return { data: MOCK_USER_RANK_INFO };
        }
      },
      providesTags: ["UserRank"],
    }),

    // Get user's badges
    getUserBadges: builder.query<UserBadge[], void>({
      query: () => ({
        url: GRAPHQL_URL,
        method: "POST",
        body: {
          query: GET_USER_BADGES,
        },
      }),
      transformResponse: (response: {
        data?: { getUserBadges: UserBadge[] };
      }) => response.data?.getUserBadges || [],
      providesTags: ["UserBadges"],
    }),

    // Get star transaction history
    getStarHistory: builder.query<StarTransaction[], number | undefined>({
      query: (limit = 20) => ({
        url: GRAPHQL_URL,
        method: "POST",
        body: {
          query: GET_STAR_HISTORY,
          variables: { limit },
        },
      }),
      transformResponse: (response: {
        data?: { getStarHistory: StarTransaction[] };
      }) => response.data?.getStarHistory || [],
      providesTags: ["StarHistory"],
    }),

    // Update privacy mode
    updatePrivacyMode: builder.mutation<boolean, boolean>({
      query: (anonymous) => ({
        url: GRAPHQL_URL,
        method: "POST",
        body: {
          query: UPDATE_PRIVACY_MODE,
          variables: { anonymous },
        },
      }),
      transformResponse: (response: {
        data?: { updatePrivacyMode: boolean };
      }) => response.data?.updatePrivacyMode || false,
      invalidatesTags: ["UserRank", "Leaderboard"],
    }),
  }),
});

// ============================================
// EXPORTED HOOKS
// ============================================

export const {
  useGetFacultyLeaderboardQuery,
  useGetNationalLeaderboardQuery,
  useGetUserRankAndStarsQuery,
  useGetUserBadgesQuery,
  useGetStarHistoryQuery,
  useUpdatePrivacyModeMutation,
} = gamificationApi;
