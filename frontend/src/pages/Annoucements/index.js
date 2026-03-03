import React, { useState, useEffect, useReducer, useContext } from "react";
import { toast } from "react-toastify";
import { useHistory } from "react-router-dom";

import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Button from "@material-ui/core/Button";
import IconButton from "@material-ui/core/IconButton";
import SearchIcon from "@material-ui/icons/Search";
import TextField from "@material-ui/core/TextField";
import InputAdornment from "@material-ui/core/InputAdornment";
import Container from "@material-ui/core/Container";
import Box from "@material-ui/core/Box";
import Typography from "@material-ui/core/Typography";
import Chip from "@material-ui/core/Chip";
import CircularProgress from "@material-ui/core/CircularProgress";

import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";
import AddIcon from '@mui/icons-material/Add';
import AnnouncementIcon from "@material-ui/icons/Announcement";
import FilterListIcon from "@material-ui/icons/FilterList";
import AttachFileIcon from "@material-ui/icons/AttachFile";
import HighlightOffIcon from "@material-ui/icons/HighlightOff";
import CheckCircleIcon from "@material-ui/icons/CheckCircle";

import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import AnnouncementModal from "../../components/AnnouncementModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import { Grid } from "@material-ui/core";
import { isArray } from "lodash";

import { AuthContext } from "../../context/Auth/AuthContext";

const reducer = (state, action) => {
  if (action.type === "LOAD_ANNOUNCEMENTS") {
    const announcements = action.payload;
    const newAnnouncements = [];

    if (isArray(announcements)) {
      announcements.forEach((announcement) => {
        const announcementIndex = state.findIndex(
          (u) => u.id === announcement.id
        );
        if (announcementIndex !== -1) {
          state[announcementIndex] = announcement;
        } else {
          newAnnouncements.push(announcement);
        }
      });
    }

    return [...state, ...newAnnouncements];
  }

  if (action.type === "UPDATE_ANNOUNCEMENTS") {
    const announcement = action.payload;
    const announcementIndex = state.findIndex((u) => u.id === announcement.id);

    if (announcementIndex !== -1) {
      state[announcementIndex] = announcement;
      return [...state];
    } else {
      return [announcement, ...state];
    }
  }

  if (action.type === "DELETE_ANNOUNCEMENT") {
    const announcementId = action.payload;

    const announcementIndex = state.findIndex((u) => u.id === announcementId);
    if (announcementIndex !== -1) {
      state.splice(announcementIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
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
  controlsSection: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: "16px",
    color: "#1a1a1a",
    marginBottom: "20px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  sectionIcon: {
    fontSize: "20px",
    color: "#0D3999",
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
    padding: "14px 32px",
    background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
    height: "42px",
    whiteSpace: "nowrap",
    textTransform: "none",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 20px rgba(13, 57, 153, 0.4)",
      background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  contentSection: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  announcementCard: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px 20px",
    transition: "all 0.3s ease",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    position: "relative",
    overflow: "hidden",
    minHeight: "140px",
    cursor: "pointer",
    height: "100%",
    "&:hover": {
      boxShadow: "0 6px 20px rgba(0, 0, 0, 0.12)",
      transform: "translateY(-4px)",
      "& $cardActions": {
        opacity: 1,
      },
    },
  },
  cardHeader: {
    textAlign: "center",
    paddingBottom: "16px",
    "& .MuiCardHeader-title": {
      fontSize: "16px",
      fontWeight: 600,
      color: "#1a1a1a",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    "& .MuiCardHeader-subheader": {
      fontSize: "13px",
      fontWeight: 500,
      marginTop: "8px",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
  },
  cardContent: {
    paddingTop: 0,
    paddingBottom: "16px",
  },
  cardActions: {
    justifyContent: "center",
    gap: "8px",
    padding: "16px",
    opacity: 0.7,
    transition: "all 0.3s ease",
  },
  actionButton: {
    borderRadius: "8px",
    padding: "8px",
    transition: "all 0.2s ease",
    "&:hover": {
      transform: "scale(1.05)",
    },
  },
  editButton: {
    backgroundColor: "#0D3999",
    color: "white",
    "&:hover": {
      backgroundColor: "#0A2C7A",
    },
  },
  deleteButton: {
    backgroundColor: "#dc2626",
    color: "white",
    "&:hover": {
      backgroundColor: "#b91c1c",
    },
  },
  priorityChip: {
    fontWeight: 600,
    minWidth: "80px",
    borderRadius: "8px",
    marginBottom: "8px",
    fontSize: "12px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  highPriority: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    color: "#dc2626",
    border: "1px solid rgba(239, 68, 68, 0.3)",
  },
  mediumPriority: {
    backgroundColor: "rgba(251, 191, 36, 0.15)",
    color: "#f59e0b",
    border: "1px solid rgba(251, 191, 36, 0.3)",
  },
  lowPriority: {
    backgroundColor: "rgba(34, 197, 94, 0.15)",
    color: "#16a34a",
    border: "1px solid rgba(34, 197, 94, 0.3)",
  },
  statusChip: {
    fontWeight: 600,
    borderRadius: "8px",
    marginBottom: "8px",
    fontSize: "12px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  activeStatus: {
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    color: "#16a34a",
    border: "1px solid rgba(34, 197, 94, 0.3)",
  },
  inactiveStatus: {
    backgroundColor: "rgba(107, 114, 128, 0.1)",
    color: "#6b7280",
    border: "1px solid rgba(107, 114, 128, 0.3)",
  },
  mediaInfo: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    color: "#666666",
    fontSize: "13px",
    marginBottom: "8px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "200px",
    flexDirection: "column",
    gap: "16px",
  },
  emptyState: {
    textAlign: "center",
    padding: "48px 24px",
    color: "#666666",
  },
  emptyStateIcon: {
    fontSize: "48px",
    color: "#d2d0ce",
    marginBottom: "16px",
  },
  emptyStateTitle: {
    fontSize: "18px",
    fontWeight: 600,
    color: "#1a1a1a",
    marginBottom: "8px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  emptyStateDescription: {
    fontSize: "14px",
    color: "#666666",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
}));

const Announcements = () => {
  const classes = useStyles();
  const history = useHistory();

  const { user, socket } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [deletingAnnouncement, setDeletingAnnouncement] = useState(null);
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [announcements, dispatch] = useReducer(reducer, []);

  useEffect(() => {
    async function fetchData() {
      if (!user.super) {
        toast.error("Esta empresa não possui permissão para acessar essa página! Estamos lhe redirecionando.");
        setTimeout(() => {
          history.push(`/`)
        }, 1000);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      fetchAnnouncements();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

  useEffect(() => {
    if (user.companyId) {
      const onCompanyAnnouncement = (data) => {
        if (data.action === "update" || data.action === "create") {
          dispatch({ type: "UPDATE_ANNOUNCEMENTS", payload: data.record });
        }
        if (data.action === "delete") {
          dispatch({ type: "DELETE_ANNOUNCEMENT", payload: +data.id });
        }
      }

      socket.on(`company-announcement`, onCompanyAnnouncement);
      return () => {
        socket.off(`company-announcement`, onCompanyAnnouncement);
      }
    }
  }, [user]);

  const fetchAnnouncements = async () => {
    try {
      const { data } = await api.get("/announcements/", {
        params: { searchParam, pageNumber },
      });
      dispatch({ type: "LOAD_ANNOUNCEMENTS", payload: data.records });
      setHasMore(data.hasMore);
      setLoading(false);
    } catch (err) {
      toastError(err);
    }
  };

  const handleOpenAnnouncementModal = () => {
    setSelectedAnnouncement(null);
    setAnnouncementModalOpen(true);
  };

  const handleCloseAnnouncementModal = () => {
    setSelectedAnnouncement(null);
    setAnnouncementModalOpen(false);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditAnnouncement = (announcement) => {
    setSelectedAnnouncement(announcement);
    setAnnouncementModalOpen(true);
  };

  const handleDeleteAnnouncement = async (announcement) => {
    try {
      if (announcement.mediaName)
        await api.delete(`/announcements/${announcement.id}/media-upload`);

      await api.delete(`/announcements/${announcement.id}`);

      toast.success(i18n.t("announcements.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingAnnouncement(null);
    setSearchParam("");
    setPageNumber(1);
  };

  const loadMore = () => {
    setPageNumber((prevState) => prevState + 1);
  };

  const handleScroll = (e) => {
    if (!hasMore || loading) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - (scrollTop + 100) < clientHeight) {
      loadMore();
    }
  };

  const translatePriority = (val) => {
    if (val === 1) return "Alta";
    if (val === 2) return "Média";
    if (val === 3) return "Baixa";
    return "Indefinida";
  };

  const getPriorityChipClass = (priority) => {
    switch(priority) {
      case 1:
        return `${classes.priorityChip} ${classes.highPriority}`;
      case 2:
        return `${classes.priorityChip} ${classes.mediumPriority}`;
      case 3:
        return `${classes.priorityChip} ${classes.lowPriority}`;
      default:
        return `${classes.priorityChip} ${classes.mediumPriority}`;
    }
  };

  const getStatusChipClass = (status) => {
    return `${classes.statusChip} ${status ? classes.activeStatus : classes.inactiveStatus}`;
  };

  return (
    <div style={{ 
      backgroundColor: "#f5f5f5", 
      minHeight: "100vh",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    }}>
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>
              {i18n.t("announcements.title")}
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Gerencie comunicados e informações importantes para sua equipe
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
        
        <Paper className={classes.controlsSection} elevation={0}>
          <Typography className={classes.sectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M3 4H21M3 4V20M21 4V20M3 20H21M8 8H16M8 12H16M8 16H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Controles e Filtros
          </Typography>
          
          <Grid container spacing={3} alignItems="flex-end">
            <Grid item xs={12} sm={6} md={8}>
              <TextField
                fullWidth
                placeholder={i18n.t("announcements.searchPlaceholder")}
                type="search"
                value={searchParam}
                onChange={handleSearch}
                variant="outlined"
                className={classes.searchField}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon style={{ color: "#666666" }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={4}>
              <Button
                startIcon={<AddIcon />}
                fullWidth
                variant="contained"
                onClick={handleOpenAnnouncementModal}
                className={classes.addButton}
                disableElevation
              >
                {i18n.t("announcements.buttons.add")}
              </Button>
            </Grid>
          </Grid>
        </Paper>

        <Paper className={classes.contentSection} elevation={0} onScroll={handleScroll}>
          <Typography className={classes.sectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Comunicados ({announcements.length})
          </Typography>
          
          {loading && announcements.length === 0 ? (
            <div className={classes.loadingContainer}>
              <CircularProgress size={40} style={{ color: "#0D3999" }} />
              <Typography style={{ 
                color: "#666666", 
                fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                fontSize: "14px"
              }}>
                Carregando comunicados...
              </Typography>
            </div>
          ) : announcements.length === 0 ? (
            <div className={classes.emptyState}>
              <AnnouncementIcon className={classes.emptyStateIcon} />
              <Typography className={classes.emptyStateTitle}>
                Nenhum comunicado encontrado
              </Typography>
              <Typography className={classes.emptyStateDescription}>
                {searchParam 
                  ? "Tente ajustar os filtros de busca ou criar um novo comunicado" 
                  : "Comece criando seu primeiro comunicado clicando no botão acima"
                }
              </Typography>
            </div>
          ) : (
            <Grid container spacing={2}>
              {announcements.map((announcement) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={announcement.id}>
                  <Card className={classes.announcementCard} variant="outlined">
                    <CardHeader
                      className={classes.cardHeader}
                      title={announcement.title}
                      subheader={
                        <Chip
                          label={translatePriority(announcement.priority)}
                          className={getPriorityChipClass(announcement.priority)}
                          size="small"
                        />
                      }
                    />
                    
                    <CardContent className={classes.cardContent}>
                      <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
                        <div className={classes.mediaInfo}>
                          <AttachFileIcon fontSize="small" />
                          <Typography variant="body2">
                            {announcement.mediaName ?? i18n.t("quickMessages.noAttachment")}
                          </Typography>
                        </div>
                        
                        <Chip
                          icon={announcement.status ? <CheckCircleIcon fontSize="small" /> : <HighlightOffIcon fontSize="small" />}
                          label={announcement.status 
                            ? i18n.t("announcements.active") 
                            : i18n.t("announcements.inactive")
                          }
                          className={getStatusChipClass(announcement.status)}
                          size="small"
                        />
                      </Box>
                    </CardContent>
                    
                    <CardActions className={classes.cardActions}>
                      <IconButton
                        size="small"
                        onClick={() => handleEditAnnouncement(announcement)}
                        className={`${classes.actionButton} ${classes.editButton}`}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>

                      <IconButton
                        size="small"
                        onClick={() => {
                          setConfirmModalOpen(true);
                          setDeletingAnnouncement(announcement);
                        }}
                        className={`${classes.actionButton} ${classes.deleteButton}`}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
              
              {loading && announcements.length > 0 && (
                <Grid item xs={12}>
                  <Box display="flex" justifyContent="center" py={2}>
                    <CircularProgress size={30} style={{ color: "#0D3999" }} />
                  </Box>
                </Grid>
              )}
            </Grid>
          )}
        </Paper>

        <ConfirmationModal
          title={
            deletingAnnouncement &&
            `${i18n.t("announcements.confirmationModal.deleteTitle")} ${deletingAnnouncement.title}?`
          }
          open={confirmModalOpen}
          onClose={setConfirmModalOpen}
          onConfirm={() => handleDeleteAnnouncement(deletingAnnouncement)}
        >
          {i18n.t("announcements.confirmationModal.deleteMessage")}
        </ConfirmationModal>
        
        <AnnouncementModal
          resetPagination={() => {
            setPageNumber(1);
            fetchAnnouncements();
          }}
          open={announcementModalOpen}
          onClose={handleCloseAnnouncementModal}
          aria-labelledby="form-dialog-title"
          announcementId={selectedAnnouncement && selectedAnnouncement.id}
        />

      </main>
    </div>
  );
};

export default Announcements;