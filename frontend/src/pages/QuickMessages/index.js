import React, { useState, useEffect, useReducer, useContext, useCallback  } from "react";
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
import CheckCircleIcon from '@material-ui/icons/CheckCircle';
import Container from "@material-ui/core/Container";
import Box from "@material-ui/core/Box";
import Typography from "@material-ui/core/Typography";
import CircularProgress from "@material-ui/core/CircularProgress";
import Chip from "@material-ui/core/Chip";
import Pagination from "@material-ui/lab/Pagination";

import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";
import MessageIcon from "@material-ui/icons/Message";
import SpeedIcon from "@material-ui/icons/Speed";
import MenuIcon from "@material-ui/icons/Menu";
import AttachFileIcon from "@material-ui/icons/AttachFile";
import AddIcon from "@material-ui/icons/Add";
import PublicIcon from "@material-ui/icons/Public";
import PersonIcon from "@material-ui/icons/Person";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import QuickMessageDialog from "../../components/QuickMessageDialog";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import { Grid } from "@material-ui/core";
import { isArray } from "lodash";
import { socketConnection } from "../../services/socket";
import { AuthContext } from "../../context/Auth/AuthContext";

const reducer = (state, action) => {
  if (action.type === "LOAD_QUICKMESSAGES") {
    return action.payload;
  }

  if (action.type === "UPDATE_QUICKMESSAGES") {
    const quickemessage = action.payload;
    const quickemessageIndex = state.findIndex((u) => u.id === quickemessage.id);

    if (quickemessageIndex !== -1) {
      const newState = [...state];
      newState[quickemessageIndex] = quickemessage;
      return newState;
    } else {
      return [quickemessage, ...state];
    }
  }

  if (action.type === "DELETE_QUICKMESSAGE") {
    const quickemessageId = action.payload;
    return state.filter((u) => u.id !== quickemessageId);
  }

  if (action.type === "RESET") {
    return [];
  }

  return state;
};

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
  controlsSection: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  controlsHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "20px",
  },
  controlsTitle: {
    display: "flex",
    alignItems: "center",
    color: "#1a1a1a",
    fontWeight: 700,
    fontSize: "16px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  searchField: {
    width: "100%",
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      fontSize: "14px",
      color: "#333333",
      background: "#ffffff",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      transition: "all 0.2s ease",
      height: "42px",
      "& input": {
        padding: "10px 14px",
        height: "42px",
        boxSizing: "border-box",
      },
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
      color: "#666666",
      fontWeight: 500,
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      "&.Mui-focused": {
        color: "#0D3999",
      },
    },
  },
  addButton: {
    padding: "10px 32px",
    background: "#0D3999",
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
    minWidth: "140px",
    "&:hover": {
      background: "#0A2C7A",
      boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
      transform: "translateY(-1px)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  tableCard: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    overflow: "hidden",
    marginBottom: "24px",
  },
  tableContainer: {
    maxHeight: "65vh",
    overflow: "auto",
    position: "relative",
  },
  modernTable: {
    width: "100%",
    borderCollapse: "collapse",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    "& thead th": {
      padding: "12px 16px",
      textAlign: "center",
      fontSize: "12px",
      fontWeight: 700,
      color: "#666666",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      background: "#f5f5f5",
      borderBottom: "2px solid #0D3999",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      position: "sticky",
      top: 0,
      zIndex: 10,
    },
    "& tbody td": {
      padding: "16px",
      fontSize: "14px",
      color: "#333333",
      borderBottom: "1px solid #e0e0e0",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      textAlign: "center",
    },
    "& tbody tr": {
      transition: "background 0.2s ease",
      "&:hover": {
        background: "#f9f9f9",
      },
    },
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "200px",
    flexDirection: "column",
    gap: "16px",
  },
  actionButton: {
    transition: "all 0.2s ease",
    "&:hover": {
      transform: "scale(1.1)",
    },
  },
  editButton: {
    color: "#0D3999",
    "&:hover": {
      color: "#0A2C7A",
      backgroundColor: "rgba(13, 57, 153, 0.1)",
    },
  },
  deleteButton: {
    color: "#dc2626",
    "&:hover": {
      color: "#991b1b",
      backgroundColor: "rgba(220, 38, 38, 0.1)",
    },
  },
  typeChip: {
    fontWeight: 600,
    borderRadius: "8px",
    minWidth: "100px",
    fontSize: "12px",
    height: "28px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  menuChip: {
    backgroundColor: "rgba(13, 57, 153, 0.1)",
    color: "#0D3999",
    border: "1px solid rgba(13, 57, 153, 0.3)",
  },
  shortcutChip: {
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    color: "#16a34a",
    border: "1px solid rgba(34, 197, 94, 0.3)",
  },
  statusIcon: {
    color: "#16a34a",
  },
  paginationContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    background: "white",
    borderTop: "1px solid #e0e0e0",
  },
  pagination: {
    "& .MuiPaginationItem-root": {
      fontWeight: 600,
      fontSize: "14px",
      margin: "0 4px",
      color: "#333333",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      borderRadius: "8px",
      "&.Mui-selected": {
        backgroundColor: "#0D3999",
        color: "white",
        "&:hover": {
          backgroundColor: "#0A2C7A",
        },
      },
      "&:hover": {
        backgroundColor: "#f5f5f5",
      },
    },
  },
  itemsInfo: {
    color: "#666666",
    fontSize: "14px",
    fontWeight: 500,
    marginRight: "24px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
}));

const Quickemessages = () => {
  const classes = useStyles();

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedQuickemessage, setSelectedQuickemessage] = useState(null);
  const [deletingQuickemessage, setDeletingQuickemessage] = useState(null);
  const [quickemessageModalOpen, setQuickMessageDialogOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [quickemessages, dispatch] = useReducer(reducer, []);
  const { user } = useContext(AuthContext);
  const { profile } = user;

  const fetchQuickemessages = useCallback(async () => {
    try {
      setLoading(true);
      
      const companyId = user.companyId;
      
      const { data } = await api.get("/quick-messages", {
        params: { 
          searchParam, 
          companyId, 
          userId: user.id
        },
      });

      const allRecords = data.records || data || [];
      const itemsPerPage = 10;
      const total = allRecords.length;
      
      const startIndex = (pageNumber - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      const paginatedRecords = allRecords.slice(startIndex, endIndex);
      
      dispatch({ type: "LOAD_QUICKMESSAGES", payload: paginatedRecords });
      setTotalCount(total);
      setTotalPages(Math.ceil(total / itemsPerPage));
      
    } catch (err) {
      console.error('Error fetching quick messages:', err);
      toastError(err);
    } finally {
      setLoading(false);
    }
  }, [searchParam, pageNumber, user.companyId, user.id]);

  useEffect(() => {
    setPageNumber(1);
    dispatch({ type: "RESET" });
  }, [searchParam]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchQuickemessages();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [fetchQuickemessages]);

  useEffect(() => {
    const companyId = user.companyId;
    const socket = socketConnection({ companyId, userId: user.id });

    socket.on(`company${companyId}-quickemessage`, (data) => {
      console.log('Socket event received:', data);
      
      if (data.action === "update" || data.action === "create") {
        fetchQuickemessages();
      }
      
      if (data.action === "delete") {
        fetchQuickemessages();
      }
    });
    
    return () => {
      socket.disconnect();
    };
  }, [user.companyId, user.id, fetchQuickemessages]);

  const handleOpenQuickMessageDialog = () => {
    setSelectedQuickemessage(null);
    setQuickMessageDialogOpen(true);
  };

  const handleCloseQuickMessageDialog = useCallback(() => {
    setSelectedQuickemessage(null);
    setQuickMessageDialogOpen(false);
    fetchQuickemessages();
  }, [fetchQuickemessages]);

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
    setPageNumber(1);
  };

  const handleEditQuickemessage = (quickemessage) => {
    setSelectedQuickemessage(quickemessage);
    setQuickMessageDialogOpen(true);
  };

  const handleDeleteQuickemessage = async (quickemessageId) => {
    try {
      await api.delete(`/quick-messages/${quickemessageId}`);
      toast.success(i18n.t("quickemessages.toasts.deleted"));
      
      fetchQuickemessages();
      
    } catch (err) {
      toastError(err);
    } finally {
      setDeletingQuickemessage(null);
      setConfirmModalOpen(false);
    }
  };

  const handlePageChange = (event, value) => {
    setPageNumber(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getTypeChip = (isCategory) => {
    if (isCategory) {
      return (
        <Chip
          icon={<MenuIcon style={{ fontSize: 16 }} />}
          label="Menu"
          className={`${classes.typeChip} ${classes.menuChip}`}
          size="small"
        />
      );
    } else {
      return (
        <Chip
          icon={<SpeedIcon style={{ fontSize: 16 }} />}
          label="Atalho"
          className={`${classes.typeChip} ${classes.shortcutChip}`}
          size="small"
        />
      );
    }
  };

  return (
    <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>
              {i18n.t("quickMessages.title")}
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Gerencie suas mensagens rápidas e menus de atendimento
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

        {/* Controls Section */}
        <Paper className={classes.controlsSection} elevation={0}>
          <div className={classes.controlsHeader}>
            <Typography className={classes.controlsTitle}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
                <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              Buscar e Gerenciar
            </Typography>
            
            <Button
              variant="contained"
              onClick={handleOpenQuickMessageDialog}
              className={classes.addButton}
              startIcon={<AddIcon />}
            >
              {i18n.t("quickMessages.buttons.add")}
            </Button>
          </div>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder={i18n.t("quickMessages.searchPlaceholder")}
                type="search"
                value={searchParam}
                onChange={handleSearch}
                className={classes.searchField}
                variant="outlined"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon style={{ color: "#666666" }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Table Section */}
        <Paper className={classes.tableCard} elevation={0}>
          <div className={classes.tableContainer}>
            {loading ? (
              <div className={classes.loadingContainer}>
                <CircularProgress size={40} style={{ color: "#0D3999" }} />
              </div>
            ) : (
              <Table size="small" className={classes.modernTable}>
                <TableHead>
                  <TableRow>
                    <TableCell align="center">
                      <Box display="flex" alignItems="center" justifyContent="center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                          <path d="M13 10V3L4 14h7v7l9-11h-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {i18n.t("quickMessages.table.shortcode")}
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" alignItems="center" justifyContent="center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                          <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Tipo de Mensagem
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" alignItems="center" justifyContent="center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                          <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {i18n.t("quickMessages.table.mediaName")}
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" alignItems="center" justifyContent="center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                          <path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2z" stroke="currentColor" strokeWidth="2" />
                        </svg>
                        {i18n.t("quickMessages.table.status")}
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" alignItems="center" justifyContent="center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {i18n.t("quickMessages.table.actions")}
                      </Box>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {quickemessages.length > 0 ? (
                    quickemessages.map((quickemessage) => (
                      <TableRow key={quickemessage.id}>
                        <TableCell align="center">
                          <Typography variant="body2" style={{ fontWeight: 600, color: "#1a1a1a" }}>
                            {quickemessage.shortcode}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          {getTypeChip(quickemessage.isCategory)}
                        </TableCell>
                        <TableCell align="center">
                          <Box display="flex" alignItems="center" justifyContent="center">
                            {quickemessage.mediaName ? (
                              <>
                                <AttachFileIcon style={{ marginRight: 6, color: "#16a34a", fontSize: 18 }} />
                                <Typography variant="body2" style={{ color: "#16a34a", fontWeight: 500 }}>
                                  {quickemessage.mediaName}
                                </Typography>
                              </>
                            ) : (
                              <Typography variant="body2" style={{ color: "#999999" }}>
                                {i18n.t("quickMessages.noAttachment")}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          {quickemessage.geral === true ? (
                            <Box display="flex" alignItems="center" justifyContent="center">
                              <PublicIcon className={classes.statusIcon} style={{ marginRight: 6, fontSize: 18 }} />
                              <Typography variant="body2" style={{ color: "#16a34a", fontWeight: 600, fontSize: "13px" }}>
                                Global
                              </Typography>
                            </Box>
                          ) : (
                            <Box display="flex" alignItems="center" justifyContent="center">
                              <PersonIcon style={{ marginRight: 6, color: "#666666", fontSize: 18 }} />
                              <Typography variant="body2" style={{ color: "#666666", fontWeight: 500, fontSize: "13px" }}>
                                Pessoal
                              </Typography>
                            </Box>
                          )}
                        </TableCell>
                        <TableCell align="center">
                          <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                            {(profile === "admin" || profile === "supervisor" ||
                              (profile === "user" && !quickemessage.geral)) && (
                              <IconButton
                                size="small"
                                onClick={() => handleEditQuickemessage(quickemessage)}
                                className={`${classes.actionButton} ${classes.editButton}`}
                              >
                                <EditIcon />
                              </IconButton>
                            )}

                            {(profile === "admin" || profile === "supervisor" ||
                              (profile === "user" && !quickemessage.geral)) && (
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  setConfirmModalOpen(true);
                                  setDeletingQuickemessage(quickemessage);
                                }}
                                className={`${classes.actionButton} ${classes.deleteButton}`}
                              >
                                <DeleteOutlineIcon />
                              </IconButton>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    !loading && (
                      <TableRow>
                        <TableCell colSpan={5} align="center" style={{ padding: "48px" }}>
                          <Box display="flex" flexDirection="column" alignItems="center">
                            <MessageIcon style={{ fontSize: "48px", color: "#d2d0ce", marginBottom: "12px" }} />
                            <Typography color="textSecondary" variant="body1" style={{ marginBottom: "4px", fontWeight: 500, color: "#1a1a1a" }}>
                              Nenhuma mensagem rápida encontrada
                            </Typography>
                            <Typography color="textSecondary" variant="body2" style={{ color: "#666666" }}>
                              Use a busca ou crie sua primeira mensagem rápida
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    )
                  )}
                  {loading && <TableRowSkeleton columns={5} />}
                </TableBody>
              </Table>
            )}
          </div>
          
          {/* Paginação */}
          {!loading && quickemessages.length > 0 && (
            <Box className={classes.paginationContainer}>
              <Typography className={classes.itemsInfo}>
                {searchParam 
                  ? `Encontradas ${totalCount} mensagens`
                  : `Mostrando ${quickemessages.length} de ${totalCount} mensagens`
                }
              </Typography>
              {totalPages > 1 && (
                <Pagination
                  count={totalPages}
                  page={pageNumber}
                  onChange={handlePageChange}
                  color="primary"
                  size="large"
                  showFirstButton
                  showLastButton
                  className={classes.pagination}
                />
              )}
            </Box>
          )}
        </Paper>

        {/* Modals */}
        <ConfirmationModal
          title={deletingQuickemessage && `${i18n.t("quickMessages.confirmationModal.deleteTitle")} ${deletingQuickemessage.shortcode}?`}
          open={confirmModalOpen}
          onClose={setConfirmModalOpen}
          onConfirm={() => handleDeleteQuickemessage(deletingQuickemessage.id)}
        >
          {i18n.t("quickMessages.confirmationModal.deleteMessage")}
        </ConfirmationModal>
        
        <QuickMessageDialog
          resetPagination={() => {
            setPageNumber(1);
            dispatch({ type: "RESET" });
          }}
          open={quickemessageModalOpen}
          onClose={handleCloseQuickMessageDialog}
          aria-labelledby="form-dialog-title"
          quickemessageId={selectedQuickemessage && selectedQuickemessage.id}
        />

      </main>
    </div>
  );
};

export default Quickemessages;