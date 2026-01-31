"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import Badge from "@mui/material/Badge";
import {
  Search,
  FilterList,
  Shuffle,
  FormatListNumbered,
} from "@mui/icons-material";
import { HealGlassCard, HealInput, HealButton } from "../common";
import type { TabValue, StudyOrder, DeckFilters } from "../../types";

interface Specialty {
  id: number;
  title: string;
}

interface FilterBarProps {
  activeTab: TabValue;
  onTabChange: (tab: TabValue) => void;
  filters: DeckFilters;
  onFiltersChange: (filters: Partial<DeckFilters>) => void;
  studyOrder: StudyOrder;
  onStudyOrderChange: (order: StudyOrder) => void;
  specialties: Specialty[];
  totalCount: number;
  dueCount: number;
  myCount: number;
  onCreateDeck?: () => void;
}

const tabConfig: { value: TabValue; label: string }[] = [
  { value: "library", label: "Library" },
  { value: "due", label: "Due" },
  { value: "mine", label: "My Decks" },
];

export default function FilterBar({
  activeTab,
  onTabChange,
  filters,
  onFiltersChange,
  studyOrder,
  onStudyOrderChange,
  specialties,
  totalCount,
  dueCount,
  myCount,
  onCreateDeck,
}: FilterBarProps) {
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);
  const isFilterOpen = Boolean(filterAnchor);

  const handleFilterClick = (event: React.MouseEvent<HTMLElement>) => {
    setFilterAnchor(event.currentTarget);
  };

  const handleFilterClose = () => {
    setFilterAnchor(null);
  };

  const activeFiltersCount = [
    filters.specialtyId !== "",
    filters.showMasteredOnly,
    filters.showUnmasteredOnly,
    filters.sortBy !== "updated",
  ].filter(Boolean).length;

  const getTabCount = (tab: TabValue) => {
    switch (tab) {
      case "library":
        return totalCount;
      case "due":
        return dueCount;
      case "mine":
        return myCount;
      default:
        return 0;
    }
  };

  return (
    <HealGlassCard sx={{ mb: 3 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 2,
          alignItems: { xs: "stretch", md: "center" },
        }}
      >
        {/* Tabs */}
        <Tabs
          value={activeTab}
          onChange={(_, value) => onTabChange(value)}
          sx={{
            minHeight: 48,
            "& .MuiTabs-indicator": {
              height: 3,
              borderRadius: "3px 3px 0 0",
              background: "linear-gradient(90deg, #2dd4a8 0%, #1fa88a 100%)",
            },
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.95rem",
              minHeight: 48,
              color: (theme) => theme.palette.heal.textMuted,
              transition: "all 0.3s ease",
              "&:hover": {
                color: (theme) => theme.palette.heal.textSecondary,
                bgcolor: (theme) => theme.palette.heal.surfaceSubtle,
              },
              "&.Mui-selected": {
                color: (theme) => theme.palette.heal.primary,
              },
            },
          }}
        >
          {tabConfig.map((tab) => (
            <Tab
              key={tab.value}
              value={tab.value}
              label={
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  {tab.label}
                  <Box
                    sx={{
                      px: 1,
                      py: 0.25,
                      borderRadius: 1,
                      bgcolor: (theme) =>
                        activeTab === tab.value
                          ? theme.palette.heal.primarySubtle
                          : theme.palette.heal.surfaceSubtle,
                      color: (theme) =>
                        activeTab === tab.value
                          ? theme.palette.heal.primary
                          : theme.palette.heal.textMuted,
                      fontSize: "0.75rem",
                      fontWeight: 600,
                    }}
                  >
                    {getTabCount(tab.value)}
                  </Box>
                </Box>
              }
            />
          ))}
        </Tabs>

        <Box sx={{ flex: 1 }} />

        {/* Search */}
        <HealInput
          placeholder="Search decks..."
          value={filters.search}
          onChange={(e) => onFiltersChange({ search: e.target.value })}
          size="small"
          healVariant="search"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: (theme) => theme.palette.heal.icon }} />
              </InputAdornment>
            ),
          }}
          sx={{ minWidth: 220 }}
        />

        {/* Study Order Toggle */}
        <IconButton
          onClick={() =>
            onStudyOrderChange(
              studyOrder === "random" ? "sequential" : "random"
            )
          }
          sx={{
            color: (theme) => theme.palette.heal.icon,
            bgcolor: (theme) => theme.palette.heal.surface,
            "&:hover": {
              color: (theme) => theme.palette.heal.primary,
              bgcolor: (theme) => theme.palette.heal.surfaceHover,
            },
          }}
        >
          {studyOrder === "random" ? <Shuffle /> : <FormatListNumbered />}
        </IconButton>

        {/* Filter Button */}
        <Badge badgeContent={activeFiltersCount} color="primary">
          <IconButton
            onClick={handleFilterClick}
            sx={{
              color: (theme) =>
                isFilterOpen
                  ? theme.palette.heal.primary
                  : theme.palette.heal.icon,
              bgcolor: (theme) =>
                isFilterOpen
                  ? theme.palette.heal.primarySubtle
                  : theme.palette.heal.surface,
              "&:hover": {
                color: (theme) => theme.palette.heal.primary,
                bgcolor: (theme) => theme.palette.heal.surfaceHover,
              },
            }}
          >
            <FilterList />
          </IconButton>
        </Badge>

        {/* Create Deck Button */}
        {onCreateDeck && (
          <HealButton healVariant="primary" onClick={onCreateDeck}>
            Create Deck
          </HealButton>
        )}
      </Box>

      {/* Filter Menu */}
      <Menu
        anchorEl={filterAnchor}
        open={isFilterOpen}
        onClose={handleFilterClose}
        PaperProps={{
          sx: {
            bgcolor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(13, 61, 45, 0.95)"
                : "rgba(255, 255, 255, 0.98)",
            backdropFilter: "blur(20px)",
            border: "1px solid",
            borderColor: (theme) => theme.palette.heal.border,
            borderRadius: 2,
            minWidth: 280,
            p: 2,
          },
        }}
      >
        <Typography
          variant="subtitle2"
          sx={{
            color: (theme) => theme.palette.heal.textPrimary,
            fontWeight: 600,
            mb: 2,
          }}
        >
          Filter & Sort
        </Typography>

        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
          <InputLabel sx={{ color: (theme) => theme.palette.heal.textMuted }}>
            Specialty
          </InputLabel>
          <Select
            value={filters.specialtyId}
            onChange={(e) =>
              onFiltersChange({ specialtyId: e.target.value as number | "" })
            }
            label="Specialty"
            sx={{
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: (theme) => theme.palette.heal.border,
              },
            }}
          >
            <MenuItem value="">All Specialties</MenuItem>
            {specialties.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.title}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
          <InputLabel sx={{ color: (theme) => theme.palette.heal.textMuted }}>
            Sort By
          </InputLabel>
          <Select
            value={filters.sortBy}
            onChange={(e) =>
              onFiltersChange({
                sortBy: e.target.value as DeckFilters["sortBy"],
              })
            }
            label="Sort By"
            sx={{
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: (theme) => theme.palette.heal.border,
              },
            }}
          >
            <MenuItem value="updated">Recently Updated</MenuItem>
            <MenuItem value="newest">Newest First</MenuItem>
            <MenuItem value="alphabetical">Alphabetical</MenuItem>
          </Select>
        </FormControl>

        <Divider
          sx={{ my: 2, borderColor: (theme) => theme.palette.heal.border }}
        />

        <FormControlLabel
          control={
            <Switch
              checked={filters.showMasteredOnly}
              onChange={(e) =>
                onFiltersChange({
                  showMasteredOnly: e.target.checked,
                  showUnmasteredOnly: false,
                })
              }
              sx={{
                "& .MuiSwitch-switchBase.Mui-checked": {
                  color: "#22c55e",
                },
                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                  bgcolor: "#22c55e",
                },
              }}
            />
          }
          label="Mastered Only"
          sx={{ color: (theme) => theme.palette.heal.textSecondary }}
        />

        <FormControlLabel
          control={
            <Switch
              checked={filters.showUnmasteredOnly}
              onChange={(e) =>
                onFiltersChange({
                  showUnmasteredOnly: e.target.checked,
                  showMasteredOnly: false,
                })
              }
              sx={{
                "& .MuiSwitch-switchBase.Mui-checked": {
                  color: "#ef4444",
                },
                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                  bgcolor: "#ef4444",
                },
              }}
            />
          }
          label="Unmastered Only"
          sx={{ color: (theme) => theme.palette.heal.textSecondary }}
        />
      </Menu>
    </HealGlassCard>
  );
}
