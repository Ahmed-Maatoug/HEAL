"use client";

import { useState, useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  CircularProgress,
  Snackbar,
  Alert,
  Tooltip,
  Grid2 as Grid,
  Skeleton,
} from "@mui/material";
import { PageTitle } from "@/components/common";
import {
  Add,
  Search,
  MoreVert,
  Edit,
  Delete,
  Folder,
  Description,
  AccessTime,
  PushPin,
  PushPinOutlined,
  Star,
  StarBorder,
  ContentCopy,
  ExpandMore,
  ExpandLess,
  LocalOffer,
} from "@mui/icons-material";
import { useAppSelector } from "@/store/hooks";
import {
  useGetNotesQuery,
  useGetNoteStatsQuery,
  useCreateNoteMutation,
  useUpdateNoteMutation,
  useDeleteNoteMutation,
  useToggleNotePinMutation,
  useToggleNoteFavoriteMutation,
  useDuplicateNoteMutation,
  type Note,
} from "@/features/notes/api/notesApi";
import { useGetSpecialtiesQuery } from "@/api/contentApi";

// Color options for notes
const NOTE_COLORS = [
  { value: "default", label: "Default", color: "#64748b" },
  { value: "red", label: "Red", color: "#ef4444" },
  { value: "orange", label: "Orange", color: "#f97316" },
  { value: "yellow", label: "Yellow", color: "#eab308" },
  { value: "green", label: "Green", color: "#22c55e" },
  { value: "blue", label: "Blue", color: "#3b82f6" },
  { value: "purple", label: "Purple", color: "#8b5cf6" },
  { value: "pink", label: "Pink", color: "#ec4899" },
];

const getColorValue = (colorName: string) => {
  return NOTE_COLORS.find((c) => c.value === colorName)?.color || "#64748b";
};

// Format date to readable string
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Word count helper
const getWordCount = (text: string) => {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
};

export default function NotebookPage() {
  // Auth
  const user = useAppSelector(
    (state: { auth: { user: { studentId?: string } | null } }) =>
      state.auth.user
  );
  const userId = user?.studentId ? parseInt(user.studentId) : 1;

  // UI State
  const [tabValue, setTabValue] = useState(0); // 0=All, 1=Pinned, 2=Favorites
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSpecialty, setFilterSpecialty] = useState<number | "">("");
  const [filterColor, setFilterColor] = useState<string>("");
  const [sortBy, setSortBy] = useState<"created" | "updated" | "title">(
    "created"
  );
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [expandedNotes, setExpandedNotes] = useState<Set<number>>(new Set());

  // Menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedNoteId, setSelectedNoteId] = useState<number | null>(null);

  // Dialog state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<number | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    color: "default",
    tags: [] as string[],
    specialtyId: "" as number | "",
    sourceReference: "",
  });
  const [newTag, setNewTag] = useState("");

  // Snackbar
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  // API Queries
  const queryParams = useMemo(
    () => ({
      userId,
      search: searchQuery || undefined,
      specialtyId: filterSpecialty || undefined,
      isPinned: tabValue === 1 ? true : undefined,
      isFavorite: tabValue === 2 ? true : undefined,
      color: filterColor || undefined,
      sortBy,
      sortOrder,
      limit: 100,
    }),
    [
      userId,
      searchQuery,
      filterSpecialty,
      tabValue,
      filterColor,
      sortBy,
      sortOrder,
    ]
  );

  const { data: notesData, isLoading: isLoadingNotes } = useGetNotesQuery(
    queryParams,
    { skip: !userId }
  );
  const { data: statsData } = useGetNoteStatsQuery(userId, { skip: !userId });
  const { data: specialtiesData } = useGetSpecialtiesQuery();

  // Mutations
  const [createNote, { isLoading: isCreating }] = useCreateNoteMutation();
  const [updateNote, { isLoading: isUpdating }] = useUpdateNoteMutation();
  const [deleteNote] = useDeleteNoteMutation();
  const [togglePin] = useToggleNotePinMutation();
  const [toggleFavorite] = useToggleNoteFavoriteMutation();
  const [duplicateNote] = useDuplicateNoteMutation();

  const notes = (notesData as { data?: Note[] })?.data || [];
  const stats = (
    statsData as {
      data?: {
        totalNotes?: number;
        pinnedCount?: number;
        favoriteCount?: number;
        tagCounts?: Record<string, number>;
      };
    }
  )?.data;
  const specialties =
    (specialtiesData as { id: number; title: string }[]) || [];

  // Handlers
  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    noteId: number
  ) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedNoteId(noteId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedNoteId(null);
  };

  const toggleExpand = (noteId: number) => {
    setExpandedNotes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(noteId)) {
        newSet.delete(noteId);
      } else {
        newSet.add(noteId);
      }
      return newSet;
    });
  };

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
      color: "default",
      tags: [],
      specialtyId: "",
      sourceReference: "",
    });
    setNewTag("");
  };

  const handleCreateNote = async () => {
    if (!formData.title.trim() || !formData.content.trim()) return;

    try {
      await createNote({
        ownerStudentId: userId,
        title: formData.title.trim(),
        content: formData.content.trim(),
        color: formData.color,
        tags: formData.tags,
        specialtyId: formData.specialtyId || undefined,
        sourceReference: formData.sourceReference || undefined,
      }).unwrap();

      setIsCreateOpen(false);
      resetForm();
      setSnackbar({
        open: true,
        message: "Note created successfully",
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to create note",
        severity: "error",
      });
    }
  };

  const handleEditClick = () => {
    const note = notes.find((n: Note) => n.id === selectedNoteId);
    if (note) {
      setEditingNote(note);
      setFormData({
        title: note.title,
        content: note.content,
        color: note.color || "default",
        tags: note.tags || [],
        specialtyId: note.specialtyId || "",
        sourceReference: note.sourceReference || "",
      });
      setIsEditOpen(true);
    }
    handleMenuClose();
  };

  const handleUpdateNote = async () => {
    if (!editingNote || !formData.title.trim() || !formData.content.trim())
      return;

    try {
      await updateNote({
        id: editingNote.id,
        title: formData.title.trim(),
        content: formData.content.trim(),
        color: formData.color,
        tags: formData.tags,
        specialtyId: formData.specialtyId || null,
        sourceReference: formData.sourceReference || undefined,
      }).unwrap();

      setIsEditOpen(false);
      setEditingNote(null);
      resetForm();
      setSnackbar({
        open: true,
        message: "Note updated successfully",
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to update note",
        severity: "error",
      });
    }
  };

  const handleDeleteClick = () => {
    setNoteToDelete(selectedNoteId);
    setDeleteConfirmOpen(true);
    handleMenuClose();
  };

  const handleConfirmDelete = async () => {
    if (!noteToDelete) return;

    try {
      await deleteNote(noteToDelete).unwrap();
      setSnackbar({
        open: true,
        message: "Note deleted successfully",
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to delete note",
        severity: "error",
      });
    }

    setDeleteConfirmOpen(false);
    setNoteToDelete(null);
  };

  const handleTogglePin = async (noteId: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await togglePin(noteId).unwrap();
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to update pin status",
        severity: "error",
      });
    }
    handleMenuClose();
  };

  const handleToggleFavorite = async (noteId: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await toggleFavorite(noteId).unwrap();
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to update favorite status",
        severity: "error",
      });
    }
    handleMenuClose();
  };

  const handleDuplicate = async () => {
    if (!selectedNoteId) return;
    try {
      await duplicateNote(selectedNoteId).unwrap();
      setSnackbar({
        open: true,
        message: "Note duplicated successfully",
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Failed to duplicate note",
        severity: "error",
      });
    }
    handleMenuClose();
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData({ ...formData, tags: [...formData.tags, newTag.trim()] });
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((t) => t !== tagToRemove),
    });
  };

  return (
    <Box>
      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Header */}
      <PageTitle
        title="Notebook"
        description="Organize your medical knowledge with smart notes"
        actions={
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => {
              resetForm();
              setIsCreateOpen(true);
            }}
            size="large"
          >
            New Note
          </Button>
        }
      />

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ textAlign: "center", py: 2 }}>
              <Description
                sx={{ fontSize: 32, color: "primary.main", mb: 0.5 }}
              />
              <Typography variant="h5" fontWeight={700}>
                {stats?.totalNotes || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Notes
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ textAlign: "center", py: 2 }}>
              <PushPin sx={{ fontSize: 32, color: "warning.main", mb: 0.5 }} />
              <Typography variant="h5" fontWeight={700}>
                {stats?.pinnedCount || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Pinned
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ textAlign: "center", py: 2 }}>
              <Star sx={{ fontSize: 32, color: "error.main", mb: 0.5 }} />
              <Typography variant="h5" fontWeight={700}>
                {stats?.favoriteCount || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Favorites
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ textAlign: "center", py: 2 }}>
              <LocalOffer
                sx={{ fontSize: 32, color: "success.main", mb: 0.5 }}
              />
              <Typography variant="h5" fontWeight={700}>
                {Object.keys(stats?.tagCounts || {}).length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tags Used
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters Bar */}
      <Box
        sx={{
          mb: 3,
          p: 2,
          bgcolor: "background.paper",
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          alignItems: "center",
        }}
      >
        {/* Search */}
        <TextField
          placeholder="Search notes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="small"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: "text.secondary" }} />
              </InputAdornment>
            ),
          }}
          sx={{ minWidth: 250 }}
        />

        {/* Tabs */}
        <Tabs
          value={tabValue}
          onChange={(_, v) => setTabValue(v)}
          sx={{
            minHeight: 40,
            "& .MuiTab-root": {
              minHeight: 40,
              textTransform: "none",
              fontWeight: 600,
            },
          }}
        >
          <Tab label="All" />
          <Tab
            label="Pinned"
            icon={<PushPin sx={{ fontSize: 16 }} />}
            iconPosition="start"
          />
          <Tab
            label="Favorites"
            icon={<Star sx={{ fontSize: 16 }} />}
            iconPosition="start"
          />
        </Tabs>

        <Divider orientation="vertical" flexItem />

        {/* Specialty Filter */}
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <Select
            value={filterSpecialty}
            displayEmpty
            onChange={(e) => setFilterSpecialty(e.target.value as number | "")}
          >
            <MenuItem value="">All Specialties</MenuItem>
            {specialties.map((s: { id: number; title: string }) => (
              <MenuItem key={s.id} value={s.id}>
                {s.title}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Color Filter */}
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <Select
            value={filterColor}
            displayEmpty
            onChange={(e) => setFilterColor(e.target.value)}
          >
            <MenuItem value="">All Colors</MenuItem>
            {NOTE_COLORS.map((c) => (
              <MenuItem key={c.value} value={c.value}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      bgcolor: c.color,
                    }}
                  />
                  {c.label}
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Sort */}
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <Select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [by, order] = e.target.value.split("-");
              setSortBy(by as "created" | "updated" | "title");
              setSortOrder(order as "desc" | "asc");
            }}
          >
            <MenuItem value="created-desc">Newest First</MenuItem>
            <MenuItem value="created-asc">Oldest First</MenuItem>
            <MenuItem value="updated-desc">Recently Updated</MenuItem>
            <MenuItem value="title-asc">A-Z</MenuItem>
            <MenuItem value="title-desc">Z-A</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Notes List */}
      {isLoadingNotes ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {[1, 2, 3].map((i) => (
            <Skeleton
              key={i}
              variant="rectangular"
              height={150}
              sx={{ borderRadius: 2 }}
            />
          ))}
        </Box>
      ) : notes.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Description sx={{ fontSize: 64, color: "text.secondary", mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {searchQuery || filterSpecialty || filterColor
              ? "No notes match your filters"
              : "No notes yet"}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {searchQuery || filterSpecialty || filterColor
              ? "Try adjusting your search or filters"
              : "Create your first note to start organizing your medical knowledge"}
          </Typography>
          {!searchQuery && !filterSpecialty && !filterColor && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => {
                resetForm();
                setIsCreateOpen(true);
              }}
            >
              Create Your First Note
            </Button>
          )}
        </Box>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {notes.map((note: Note) => {
            const isExpanded = expandedNotes.has(note.id);
            const shouldTruncate = note.content.length > 300;
            const displayContent =
              shouldTruncate && !isExpanded
                ? note.content.substring(0, 300) + "..."
                : note.content;

            return (
              <Card
                key={note.id}
                sx={{
                  transition: "all 0.2s",
                  borderLeft: `4px solid ${getColorValue(note.color)}`,
                  "&:hover": { boxShadow: 6 },
                }}
              >
                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    <Box sx={{ flex: 1 }}>
                      {/* Title Row */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          mb: 1,
                        }}
                      >
                        {note.isPinned && (
                          <PushPin
                            sx={{ color: "warning.main", fontSize: 18 }}
                          />
                        )}
                        <Typography variant="h6" fontWeight={600}>
                          {note.title}
                        </Typography>
                        {note.isFavorite && (
                          <Star sx={{ color: "error.main", fontSize: 18 }} />
                        )}
                      </Box>

                      {/* Metadata Chips */}
                      <Box
                        sx={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 1,
                          mb: 2,
                        }}
                      >
                        {note.specialtyTitle && (
                          <Chip
                            label={note.specialtyTitle}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        )}
                        {note.sourceReference && (
                          <Chip
                            icon={
                              <Folder sx={{ fontSize: "14px !important" }} />
                            }
                            label={note.sourceReference}
                            size="small"
                            variant="outlined"
                          />
                        )}
                        <Chip
                          icon={
                            <AccessTime sx={{ fontSize: "14px !important" }} />
                          }
                          label={formatDate(note.createdAt)}
                          size="small"
                          variant="outlined"
                        />
                        <Chip
                          label={`${getWordCount(note.content)} words`}
                          size="small"
                          variant="outlined"
                          sx={{ opacity: 0.7 }}
                        />
                      </Box>

                      {/* Tags */}
                      {note.tags && note.tags.length > 0 && (
                        <Box
                          sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 0.5,
                            mb: 2,
                          }}
                        >
                          {note.tags.map((tag: string) => (
                            <Chip
                              key={tag}
                              label={tag}
                              size="small"
                              sx={{
                                bgcolor: "action.selected",
                                fontWeight: 500,
                                fontSize: "0.75rem",
                              }}
                            />
                          ))}
                        </Box>
                      )}

                      {/* Content */}
                      <Typography
                        variant="body2"
                        sx={{
                          whiteSpace: "pre-wrap",
                          bgcolor: "action.hover",
                          p: 2,
                          borderRadius: 1,
                          fontFamily: "monospace",
                          fontSize: "0.85rem",
                          color: "text.secondary",
                        }}
                      >
                        {displayContent}
                      </Typography>

                      {/* Expand/Collapse Button */}
                      {shouldTruncate && (
                        <Button
                          size="small"
                          onClick={() => toggleExpand(note.id)}
                          startIcon={
                            isExpanded ? <ExpandLess /> : <ExpandMore />
                          }
                          sx={{ mt: 1, textTransform: "none" }}
                        >
                          {isExpanded ? "Show less" : "Show more"}
                        </Button>
                      )}
                    </Box>

                    {/* Actions */}
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 0.5,
                      }}
                    >
                      <Tooltip title={note.isPinned ? "Unpin" : "Pin"}>
                        <IconButton
                          size="small"
                          onClick={(e) => handleTogglePin(note.id, e)}
                        >
                          {note.isPinned ? (
                            <PushPin color="warning" />
                          ) : (
                            <PushPinOutlined />
                          )}
                        </IconButton>
                      </Tooltip>
                      <Tooltip
                        title={
                          note.isFavorite
                            ? "Remove from favorites"
                            : "Add to favorites"
                        }
                      >
                        <IconButton
                          size="small"
                          onClick={(e) => handleToggleFavorite(note.id, e)}
                        >
                          {note.isFavorite ? (
                            <Star color="error" />
                          ) : (
                            <StarBorder />
                          )}
                        </IconButton>
                      </Tooltip>
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, note.id)}
                      >
                        <MoreVert />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEditClick}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          Edit
        </MenuItem>
        <MenuItem onClick={handleDuplicate}>
          <ListItemIcon>
            <ContentCopy fontSize="small" />
          </ListItemIcon>
          Duplicate
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleDeleteClick} sx={{ color: "error.main" }}>
          <ListItemIcon>
            <Delete fontSize="small" sx={{ color: "error.main" }} />
          </ListItemIcon>
          Delete
        </MenuItem>
      </Menu>

      {/* Create/Edit Dialog */}
      <Dialog
        open={isCreateOpen || isEditOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setIsEditOpen(false);
          setEditingNote(null);
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {isEditOpen ? "Edit Note" : "Create New Note"}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Title"
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            sx={{ mt: 1, mb: 2 }}
          />

          <TextField
            fullWidth
            label="Content"
            multiline
            rows={10}
            value={formData.content}
            onChange={(e) =>
              setFormData({ ...formData, content: e.target.value })
            }
            placeholder="Write your notes here... Supports markdown-like formatting."
            sx={{ mb: 2, fontFamily: "monospace" }}
          />

          <Grid container spacing={2} sx={{ mb: 2 }}>
            {/* Specialty */}
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Specialty</InputLabel>
                <Select
                  value={formData.specialtyId}
                  label="Specialty"
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      specialtyId: e.target.value as number | "",
                    })
                  }
                >
                  <MenuItem value="">None</MenuItem>
                  {specialties.map((s) => (
                    <MenuItem key={s.id} value={s.id}>
                      {s.title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Color */}
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Color</InputLabel>
                <Select
                  value={formData.color}
                  label="Color"
                  onChange={(e) =>
                    setFormData({ ...formData, color: e.target.value })
                  }
                >
                  {NOTE_COLORS.map((c) => (
                    <MenuItem key={c.value} value={c.value}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Box
                          sx={{
                            width: 16,
                            height: 16,
                            borderRadius: "50%",
                            bgcolor: c.color,
                          }}
                        />
                        {c.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* Source Reference */}
          <TextField
            fullWidth
            label="Source Reference (optional)"
            value={formData.sourceReference}
            onChange={(e) =>
              setFormData({ ...formData, sourceReference: e.target.value })
            }
            placeholder="e.g., Acute Chest Pain - Lesson 5"
            size="small"
            sx={{ mb: 2 }}
          />

          {/* Tags */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Tags
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 1 }}>
              {formData.tags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  onDelete={() => removeTag(tag)}
                  size="small"
                />
              ))}
            </Box>
            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField
                size="small"
                placeholder="Add a tag..."
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) =>
                  e.key === "Enter" && (e.preventDefault(), addTag())
                }
                sx={{ flex: 1 }}
              />
              <Button
                variant="outlined"
                onClick={addTag}
                disabled={!newTag.trim()}
              >
                Add
              </Button>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setIsCreateOpen(false);
              setIsEditOpen(false);
              setEditingNote(null);
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={isEditOpen ? handleUpdateNote : handleCreateNote}
            disabled={
              !formData.title.trim() ||
              !formData.content.trim() ||
              isCreating ||
              isUpdating
            }
          >
            {isCreating || isUpdating ? (
              <CircularProgress size={20} />
            ) : isEditOpen ? (
              "Save Changes"
            ) : (
              "Create Note"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
      >
        <DialogTitle>Delete Note?</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this note? This action cannot be
            undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
