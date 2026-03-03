import React, {
  useState,
  useEffect,
  useCallback,
  useContext,
} from "react";
import { toast } from "react-toastify";

import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Button from "@material-ui/core/Button";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import IconButton from "@material-ui/core/IconButton";
import SearchIcon from "@material-ui/icons/Search";
import TextField from "@material-ui/core/TextField";
import InputAdornment from "@material-ui/core/InputAdornment";
import Container from "@material-ui/core/Container";
import Typography from "@material-ui/core/Typography";
import Box from "@material-ui/core/Box";
import CircularProgress from "@material-ui/core/CircularProgress";

import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";
import LabelIcon from "@material-ui/icons/Label";
import AddIcon from "@material-ui/icons/Add";
import FilterListIcon from "@material-ui/icons/FilterList";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import TagModal from "../../components/TagModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import { Chip } from "@material-ui/core";
import { AuthContext } from "../../context/Auth/AuthContext";

const useStyles = makeStyles((theme) => ({
  container: {
    paddingTop: "32px",
    paddingBottom: "32px",
    maxWidth: "1600px",
    margin: "0 auto",
    padding: "32px 40px",
  },
  header: {
    background: "#ffffff",
    borderBottom: "3px solid #0D3999",
    padding: "20px 0",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
    width: "100%",
  },
  headerContent: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    maxWidth: "1600px",
    margin: "0 auto",
    padding: "0 40px",
    position: "relative",
    zIndex: 1,
  },
  headerIcon: {
    display: "none",
  },
  headerText: {
    display: "flex",
    flexDirection: "column",
  },
  headerTitle: {
    fontWeight: 700,
    fontSize: "22px",
    color: "#1a1a1a",
    marginBottom: "2px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  headerSubtitle: {
    fontSize: "13px",
    color: "#666666",
    fontWeight: 500,
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  headerDate: {
    fontSize: "13px",
    color: "#666666",
    fontWeight: 500,
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  filtersSection: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  filtersTitle: {
    display: "flex",
    alignItems: "center",
    marginBottom: "20px",
    color: "#1a1a1a",
    fontWeight: 700,
    fontSize: "16px",
    gap: "8px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  filtersContent: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap",
  },
  searchField: {
    flex: 1,
    minWidth: "250px",
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      fontSize: "14px",
      color: "#333333",
      background: "#ffffff",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      transition: "all 0.2s ease",
      height: "42px",
      "& fieldset": {
        borderColor: "#e0e0e0",
        borderWidth: "2px",
      },
      "&:hover fieldset": {
        borderColor: "#0D3999",
      },
      "&.Mui-focused fieldset": {
        borderColor: "#0D3999",
        boxShadow: "0 0 0 4px rgba(13, 57, 153, 0.1)",
      },
    },
    "& .MuiInputLabel-root": {
      fontSize: "14px",
      fontWeight: 500,
      color: "#666666",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      "&.Mui-focused": {
        color: "#0D3999",
      },
    },
  },
  addButton: {
    padding: "10px 32px",
    background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 2px 6px rgba(13, 57, 153, 0.2)",
    textTransform: "none",
    height: "42px",
    minWidth: "120px",
    "&:hover": {
      background: "linear-gradient(135deg, #0A2C7A 0%, #08215C 100%)",
      boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
      transform: "translateY(-1px)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  refreshButton: {
    padding: "10px 32px",
    background: "#ffffff",
    color: "#333333",
    border: "2px solid #e0e0e0",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    textTransform: "none",
    height: "42px",
    minWidth: "120px",
    "&:hover": {
      background: "#f5f5f5",
      borderColor: "#0D3999",
      transform: "translateY(-1px)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  resultsCounter: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#666666",
    fontWeight: 600,
    fontSize: "14px",
    marginTop: "16px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  tableCard: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    overflow: "hidden",
  },
  modernTable: {
    width: "100%",
    borderCollapse: "collapse",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    "& thead th": {
      padding: "12px 16px",
      textAlign: "left",
      fontSize: "12px",
      fontWeight: 700,
      color: "#666666",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      background: "#f5f5f5",
      borderBottom: "2px solid #0D3999",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    "& tbody td": {
      padding: "16px",
      fontSize: "14px",
      color: "#333333",
      borderBottom: "1px solid #e0e0e0",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    "& tbody tr": {
      transition: "background 0.2s ease",
      "&:hover": {
        background: "#f9f9f9",
      },
    },
  },
  modernChip: {
    borderRadius: "8px",
    fontWeight: 600,
    fontSize: "13px",
    padding: "6px 14px",
    border: "none",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)",
    transition: "all 0.2s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    "&:hover": {
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
    },
  },
  actionButton: {
    borderRadius: "8px",
    padding: "8px",
    margin: "0 4px",
    transition: "all 0.2s ease",
    "&:hover": {
      transform: "scale(1.1)",
    },
  },
  editButton: {
    color: "#0D3999",
    "&:hover": {
      backgroundColor: "rgba(13, 57, 153, 0.1)",
    },
  },
  deleteButton: {
    color: "#dc2626",
    "&:hover": {
      backgroundColor: "rgba(220, 38, 38, 0.1)",
    },
  },
  emptyState: {
    textAlign: "center",
    padding: "48px",
    color: "#666666",
  },
  emptyIcon: {
    fontSize: "64px",
    marginBottom: "16px",
    opacity: 0.3,
    color: "#d2d0ce",
  },
  mainPaper: {
    overflowY: "auto",
    maxHeight: "calc(100vh - 400px)",
    "&::-webkit-scrollbar": {
      width: "8px",
    },
    "&::-webkit-scrollbar-track": {
      background: "#f5f5f5",
      borderRadius: "4px",
    },
    "&::-webkit-scrollbar-thumb": {
      background: "#c0c0c0",
      borderRadius: "4px",
      "&:hover": {
        background: "#a0a0a0",
      },
    },
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "200px",
  },
}));

const Tags = () => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);

  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [selectedTag, setSelectedTag] = useState(null);
  const [deletingTag, setDeletingTag] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [tagModalOpen, setTagModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchAllTags = useCallback(async () => {
    try {
      setLoading(true);
      console.log("Fetching ALL tags...");
      
      const { data } = await api.get("/tags/", {
        params: { 
          searchParam, 
          offset: 0,
          limit: 1000,
          kanban: 0 
        },
      });
      
      console.log("Tags fetched:", data.tags?.length || 0);
      setTags(data.tags || []);
      setLoading(false);
    } catch (err) {
      console.error("Fetch error:", err);
      setLoading(false);
      toastError(err);
    }
  }, [searchParam]);

  useEffect(() => {
    fetchAllTags();
  }, [searchParam, refreshTrigger, fetchAllTags]);

  const forceRefresh = useCallback(() => {
    console.log("FORCE REFRESH TRIGGERED");
    setRefreshTrigger(prev => prev + 1);
  }, []);

  const handleOpenTagModal = () => {
    setSelectedTag(null);
    setTagModalOpen(true);
  };

  const handleCloseTagModal = () => {
    setSelectedTag(null);
    setTagModalOpen(false);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditTag = (tag) => {
    setSelectedTag(tag);
    setTagModalOpen(true);
  };

  const handleDeleteTag = async (tagId) => {
    try {
      await api.delete(`/tags/${tagId}`);
      toast.success(i18n.t("tags.toasts.deleted"));
      forceRefresh();
    } catch (err) {
      toastError(err);
    }
    setDeletingTag(null);
    setConfirmModalOpen(false);
  };

  const handleTagModalReload = useCallback(() => {
    console.log("Modal reload - FORCING REFRESH");
    
    setTimeout(() => {
      forceRefresh();
    }, 200);
  }, [forceRefresh]);

  return (
    <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      {/* Modals */}
      <ConfirmationModal
        title={deletingTag && `${i18n.t("tags.confirmationModal.deleteTitle")}`}
        open={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={() => handleDeleteTag(deletingTag.id)}
      >
        {i18n.t("tags.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      
      <TagModal
        open={tagModalOpen}
        onClose={handleCloseTagModal}
        reload={handleTagModalReload}
        aria-labelledby="form-dialog-title"
        tagId={selectedTag && selectedTag.id}
        kanban={0}
      />

      {/* Header */}
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>
              {i18n.t("tags.title")}
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Gerencie as etiquetas do sistema de forma eficiente
            </Typography>
          </div>
          <div className={classes.headerDate}>
            {new Date().toLocaleDateString('pt-BR', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            }).replace(/^\w/, c => c.toUpperCase())}
          </div>
        </div>
      </header>

      <main className={classes.container} style={{ position: "relative", zIndex: 1 }}>
        
        {/* Filters Section */}
        <div className={classes.filtersSection}>
          <Typography className={classes.filtersTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M22 3H2L10 12.46V19L14 21V12.46L22 3Z" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Pesquisa e Ações
          </Typography>
          
          <div className={classes.filtersContent}>
            <TextField
              className={classes.searchField}
              placeholder={i18n.t("contacts.searchPlaceholder")}
              type="search"
              value={searchParam}
              onChange={handleSearch}
              variant="outlined"
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon style={{ color: "#666666" }} />
                  </InputAdornment>
                ),
              }}
            />
            
            <Button
              className={classes.addButton}
              variant="contained"
              onClick={handleOpenTagModal}
              startIcon={<AddIcon />}
            >
              {i18n.t("tags.buttons.add")}
            </Button>

            <Button
              onClick={forceRefresh}
              variant="outlined"
              className={classes.refreshButton}
            >
              Atualizar
            </Button>
          </div>

          {/* Results Counter */}
          <div className={classes.resultsCounter}>
            <LabelIcon style={{ fontSize: "18px" }} />
            Total: {tags.length} {tags.length === 1 ? 'etiqueta' : 'etiquetas'}
            {loading && " (carregando...)"}
          </div>
        </div>

        {/* Table */}
        <div className={classes.tableCard}>
          {loading ? (
            <div className={classes.loadingContainer}>
              <CircularProgress size={40} />
            </div>
          ) : (
            <div className={classes.mainPaper}>
              <Table className={classes.modernTable} size="medium">
                <TableHead>
                  <TableRow>
                    <TableCell align="center">
                      <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M20.59 13.41L13.42 20.58C13.2343 20.766 13.0137 20.9135 12.7709 21.0141C12.5281 21.1148 12.2678 21.1666 12.005 21.1666C11.7422 21.1666 11.4819 21.1148 11.2391 21.0141C10.9963 20.9135 10.7757 20.766 10.59 20.58L2 12V2H12L20.59 10.59C20.9625 10.9647 21.1716 11.4716 21.1716 12C21.1716 12.5284 20.9625 13.0353 20.59 13.41Z" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M7 7H7.01" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {i18n.t("tags.table.name")}
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="9" cy="7" r="4" stroke="#666666" strokeWidth="2" />
                        </svg>
                        {i18n.t("tags.table.contacts")}
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      {i18n.t("tags.table.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tags.map((tag) => (
                    <TableRow key={tag.id}>
                      <TableCell align="center">
                        <Chip
                          className={classes.modernChip}
                          style={{
                            backgroundColor: tag.color || '#0D3999',
                            color: "white",
                          }}
                          label={tag.name || 'Nome não disponível'}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                          <Typography variant="body2" style={{ fontWeight: 600, color: "#333333" }}>
                            {tag.contactsCount || 0}
                          </Typography>
                          <Typography variant="caption" style={{ color: "#666666" }}>
                            {(tag.contactsCount || 0) === 1 ? 'contato' : 'contatos'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <IconButton 
                          className={`${classes.actionButton} ${classes.editButton}`}
                          onClick={() => handleEditTag(tag)}
                          title="Editar etiqueta"
                          size="small"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>

                        <IconButton
                          className={`${classes.actionButton} ${classes.deleteButton}`}
                          onClick={(e) => {
                            setConfirmModalOpen(true);
                            setDeletingTag(tag);
                          }}
                          title="Excluir etiqueta"
                          size="small"
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}

                  {loading && <TableRowSkeleton columns={3} />}

                  {/* Empty State */}
                  {!loading && tags.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className={classes.emptyState}>
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" style={{ marginBottom: "16px", opacity: 0.3 }}>
                          <path d="M20.59 13.41L13.42 20.58C13.2343 20.766 13.0137 20.9135 12.7709 21.0141C12.5281 21.1148 12.2678 21.1666 12.005 21.1666C11.7422 21.1666 11.4819 21.1148 11.2391 21.0141C10.9963 20.9135 10.7757 20.766 10.59 20.58L2 12V2H12L20.59 10.59C20.9625 10.9647 21.1716 11.4716 21.1716 12C21.1716 12.5284 20.9625 13.0353 20.59 13.41Z" stroke="#d2d0ce" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M7 7H7.01" stroke="#d2d0ce" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <Typography variant="h6" style={{ marginBottom: "8px", color: "#666666", fontWeight: 600, fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                          {searchParam ? 'Nenhuma etiqueta encontrada' : 'Nenhuma etiqueta cadastrada'}
                        </Typography>
                        <Typography variant="body2" style={{ color: "#999999", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                          {searchParam 
                            ? 'Tente ajustar os termos da pesquisa'
                            : 'Comece criando sua primeira etiqueta'
                          }
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

      </main>
    </div>
  );
};

export default Tags;