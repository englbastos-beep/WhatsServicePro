import React, { useEffect, useReducer, useState, useContext } from "react";

import {
  Button,
  IconButton,
  makeStyles,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Container,
  Box,
  TextField,
  InputAdornment,
  Grid,
  TableContainer,
} from "@material-ui/core";

import TableRowSkeleton from "../../components/TableRowSkeleton";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import api from "../../services/api";
import { DeleteOutline, Edit, Search, Add } from "@material-ui/icons";
import QueueIcon from "@material-ui/icons/Queue";
import LabelIcon from "@material-ui/icons/Label";
import PaletteIcon from "@material-ui/icons/Palette";
import SortIcon from "@material-ui/icons/Sort";
import ChatIcon from "@material-ui/icons/Chat";
import FilterListIcon from "@material-ui/icons/FilterList";
import TrendingUpIcon from "@material-ui/icons/TrendingUp";
import QueueModal from "../../components/QueueModal";
import { toast } from "react-toastify";
import ConfirmationModal from "../../components/ConfirmationModal";
import { socketConnection } from "../../services/socket";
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
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  metricsSection: {
    marginBottom: "32px",
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: "16px",
    color: "#1a1a1a",
    marginBottom: "20px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  modernCard: {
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
      "& $cardBackgroundIcon": {
        transform: "translate(10px, -10px) scale(1.1)",
        opacity: 0.15,
      },
    },
  },
  cardBackgroundIcon: {
    position: "absolute",
    right: "-10px",
    bottom: "-10px",
    width: "120px",
    height: "120px",
    opacity: 0.08,
    transition: "all 0.4s ease",
    pointerEvents: "none",
    "& svg": {
      width: "100%",
      height: "100%",
    },
  },
  cardTop: {
    marginBottom: "16px",
  },
  cardIcon: {
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: "13px",
    fontWeight: 600,
    color: "#666666",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "12px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  cardValue: {
    fontSize: "32px",
    fontWeight: 700,
    lineHeight: 1,
    color: "#1a1a1a",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  totalCard: {
    "& $cardIcon": {
      background: "rgba(13, 57, 153, 0.1)",
    },
  },
  greetingCard: {
    "& $cardIcon": {
      background: "rgba(34, 197, 94, 0.1)",
    },
  },
  orderCard: {
    "& $cardIcon": {
      background: "rgba(251, 191, 36, 0.1)",
    },
  },
  activeCard: {
    "& $cardIcon": {
      background: "rgba(168, 85, 247, 0.1)",
    },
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
      },
      "&:hover fieldset": {
        borderColor: "#d0d0d0",
      },
      "&.Mui-focused fieldset": {
        borderColor: "#999999",
        boxShadow: "0 0 0 3px rgba(0, 0, 0, 0.05)",
      },
    },
    "& .MuiInputLabel-root": {
      fontSize: "13px",
      fontWeight: 600,
      color: "#666666",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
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
    minWidth: "120px",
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
    padding: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  queuesTable: {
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
  queueName: {
    fontWeight: 600,
    color: "#1a1a1a",
    fontSize: "14px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  queueId: {
    fontWeight: 600,
    color: "#0D3999",
    fontSize: "14px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  colorIndicator: {
    width: "60px",
    height: "20px",
    borderRadius: "10px",
    border: "2px solid #e0e0e0",
  },
  queueText: {
    fontFamily: "'Ubuntu', monospace",
    backgroundColor: "#f5f5f5",
    padding: "4px 8px",
    borderRadius: "4px",
    fontSize: "12px",
    color: "#666666",
    maxWidth: "300px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  editIcon: {
    color: "#0D3999",
    backgroundColor: "#f5f5f5",
    padding: "6px",
    borderRadius: "4px",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "#e0e0e0",
      transform: "scale(1.05)",
    },
  },
  deleteIcon: {
    color: "#dc2626",
    backgroundColor: "#f5f5f5",
    padding: "6px",
    borderRadius: "4px",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "#e0e0e0",
      transform: "scale(1.05)",
    },
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "200px",
  },
  emptyState: {
    textAlign: "center",
    padding: "48px 32px",
  },
  emptyStateIcon: {
    fontSize: "64px",
    color: "#d2d0ce",
    marginBottom: "16px",
  },
}));
const reducer = (state, action) => {
  if (action.type === "LOAD_QUEUES") {
    const queues = action.payload;
    if (!Array.isArray(queues)) {
      console.error("LOAD_QUEUES: payload deve ser um array", queues);
      return state;
    }
    
    const newState = [...state];
    const newQueues = [];

    queues.forEach((queue) => {
      if (!queue || typeof queue.id === 'undefined') {
        console.error("Queue inválida:", queue);
        return;
      }
      
      const queueIndex = newState.findIndex((q) => q.id === queue.id);
      if (queueIndex !== -1) {
        newState[queueIndex] = { ...queue };
      } else {
        newQueues.push({ ...queue });
      }
    });

    return [...newState, ...newQueues];
  }

  if (action.type === "UPDATE_QUEUES") {
    const queue = action.payload;
    if (!queue || typeof queue.id === 'undefined') {
      console.error("UPDATE_QUEUES: queue inválida", queue);
      return state;
    }
    
    const queueIndex = state.findIndex((u) => u.id === queue.id);
    const newState = [...state];

    if (queueIndex !== -1) {
      newState[queueIndex] = { ...queue };
      return newState;
    } else {
      return [{ ...queue }, ...newState];
    }
  }

  if (action.type === "DELETE_QUEUE") {
    const queueId = action.payload;
    if (typeof queueId === 'undefined') {
      console.error("DELETE_QUEUE: queueId inválido", queueId);
      return state;
    }
    
    return state.filter((q) => q.id !== queueId);
  }

  if (action.type === "RESET") {
    return [];
  }

  return state;
};

const Queues = () => {
  const classes = useStyles();

  const [queues, dispatch] = useReducer(reducer, []);
  const [loading, setLoading] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [queueModalOpen, setQueueModalOpen] = useState(false);
  const [selectedQueue, setSelectedQueue] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const loadQueues = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/queue");
        if (data && Array.isArray(data)) {
          dispatch({ type: "LOAD_QUEUES", payload: data });
        } else {
          console.error("Dados inválidos recebidos da API:", data);
          dispatch({ type: "LOAD_QUEUES", payload: [] });
        }
      } catch (err) {
        console.error("Erro ao carregar filas:", err);
        toastError(err);
        dispatch({ type: "LOAD_QUEUES", payload: [] });
      } finally {
        setLoading(false);
      }
    };

    loadQueues();
  }, []);

  useEffect(() => {
    if (!user || !user.companyId || !user.id) {
      console.warn("User não disponível para conexão socket:", user);
      return;
    }

    let socket;
    
    try {
      const companyId = user.companyId;
      socket = socketConnection({ companyId, userId: user.id });

      socket.on(`company-${companyId}-queue`, (data) => {
        try {
          if (!data) {
            console.error("Dados socket inválidos:", data);
            return;
          }

          if (data.action === "update" || data.action === "create") {
            if (data.queue) {
              dispatch({ type: "UPDATE_QUEUES", payload: data.queue });
            }
          }

          if (data.action === "delete") {
            if (data.queueId) {
              dispatch({ type: "DELETE_QUEUE", payload: data.queueId });
            }
          }
        } catch (error) {
          console.error("Erro ao processar evento socket:", error, data);
        }
      });

      socket.on('connect_error', (error) => {
        console.error("Erro de conexão socket:", error);
      });

    } catch (error) {
      console.error("Erro ao configurar socket:", error);
    }

    return () => {
      if (socket) {
        try {
          socket.disconnect();
        } catch (error) {
          console.error("Erro ao desconectar socket:", error);
        }
      }
    };
  }, [user?.companyId, user?.id]);

  const handleOpenQueueModal = () => {
    setQueueModalOpen(true);
    setSelectedQueue(null);
  };

  const handleCloseQueueModal = () => {
    setQueueModalOpen(false);
    setSelectedQueue(null);
  };

  const handleEditQueue = (queue) => {
    if (!queue) {
      console.error("Queue inválida para edição:", queue);
      return;
    }
    setSelectedQueue(queue);
    setQueueModalOpen(true);
  };

  const handleCloseConfirmationModal = () => {
    setConfirmModalOpen(false);
    setSelectedQueue(null);
  };

  const handleDeleteQueue = async (queueId) => {
    if (!queueId) {
      console.error("QueueId inválido para deleção:", queueId);
      return;
    }
    
    try {
      await api.delete(`/queue/${queueId}`);
      toast.success(i18n.t("Queue deleted successfully!"));
    } catch (err) {
      console.error("Erro ao deletar fila:", err);
      toastError(err);
    } finally {
      setSelectedQueue(null);
      setConfirmModalOpen(false);
    }
  };

  const handleSearch = (event) => {
    const value = event?.target?.value || "";
    setSearchParam(value.toLowerCase());
  };

  const filteredQueues = React.useMemo(() => {
    if (!Array.isArray(queues)) {
      console.error("Queues não é um array:", queues);
      return [];
    }

    if (!searchParam.trim()) {
      return queues;
    }

    return queues.filter(queue => {
      if (!queue) return false;
      
      const name = queue.name || "";
      const greeting = queue.greetingMessage || "";
      const order = queue.orderQueue || "";
      
      return (
        name.toLowerCase().includes(searchParam) ||
        greeting.toLowerCase().includes(searchParam) ||
        order.toLowerCase().includes(searchParam)
      );
    });
  }, [queues, searchParam]);

  const getQueueStats = React.useCallback(() => {
    if (!Array.isArray(queues)) {
      return { total: 0, withGreeting: 0, withOrderQueue: 0, active: 0 };
    }

    const validQueues = queues.filter(q => q && typeof q === 'object');
    const total = validQueues.length;
    const withGreeting = validQueues.filter(q => 
      q.greetingMessage && 
      typeof q.greetingMessage === 'string' && 
      q.greetingMessage.trim() !== ''
    ).length;
    const withOrderQueue = validQueues.filter(q => 
      q.orderQueue && 
      typeof q.orderQueue === 'string' && 
      q.orderQueue.trim() !== ''
    ).length;
    const active = total;

    return { total, withGreeting, withOrderQueue, active };
  }, [queues]);

  const stats = getQueueStats();

  const getIconSVG = (iconType, color, size = "22") => {
    const icons = {
      queue: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M3 6H21M3 12H21M3 18H21" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      ),
      chat: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      sort: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M3 6H13M3 12H11M3 18H13M17 8L21 12L17 16" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      label: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M20.59 13.41L13.42 20.58C13.2343 20.766 13.0137 20.9135 12.7709 21.0141C12.5281 21.1148 12.2678 21.1666 12.005 21.1666C11.7422 21.1666 11.4819 21.1148 11.2391 21.0141C10.9963 20.9135 10.7757 20.766 10.59 20.58L2 12V2H12L20.59 10.59C20.9625 10.9647 21.1716 11.4716 21.1716 12C21.1716 12.5284 20.9625 13.0353 20.59 13.41Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="7" cy="7" r="1.5" fill={color} />
        </svg>
      ),
    };
    return icons[iconType] || icons.queue;
  };

  const SimpleCard = ({ icon, title, value, cardClass, loading, backgroundIcon, iconColor }) => (
    <div className={`${classes.modernCard} ${cardClass}`}>
      <div className={classes.cardBackgroundIcon} style={{ color: iconColor }}>
        {getIconSVG(backgroundIcon, iconColor, "120")}
      </div>
      <div className={classes.cardTop}>
        <div className={classes.cardIcon}>
          {getIconSVG(icon, iconColor, "22")}
        </div>
      </div>
      <div className={classes.cardTitle}>{title}</div>
      <div className={classes.cardValue}>{loading ? "..." : value}</div>
    </div>
  );

  if (!user) {
    return (
      <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
        <Container maxWidth="xl">
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh" style={{ position: "relative", zIndex: 1 }}>
            <Typography>Carregando...</Typography>
          </Box>
        </Container>
      </div>
    );
  }
  return (
    <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>
              {i18n.t("queues.title")}
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Gerencie filas de atendimento e configurações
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
        <ConfirmationModal
          title={
            selectedQueue && selectedQueue.name
              ? `${i18n.t("queues.confirmationModal.deleteTitle")} ${selectedQueue.name}?`
              : i18n.t("queues.confirmationModal.deleteTitle")
          }
          open={confirmModalOpen}
          onClose={handleCloseConfirmationModal}
          onConfirm={() => handleDeleteQueue(selectedQueue?.id)}
        >
          {i18n.t("queues.confirmationModal.deleteMessage")}
        </ConfirmationModal>
        
        <QueueModal
          open={queueModalOpen}
          onClose={handleCloseQueueModal}
          queueId={selectedQueue?.id}
          onEdit={(res) => {
            if (res) {
              setTimeout(() => {
                handleEditQueue(res)
              }, 500)
            }
          }}
        />

        {/* Filters Section */}
        <div className={classes.filtersSection}>
          <Typography className={classes.filtersTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
              <path d="M22 3H2L10 12.46V19L14 21V12.46L22 3Z" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Buscar e Gerenciar Filas
          </Typography>
          
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={9}>
              <TextField
                placeholder="Buscar por nome, saudação ou ordem..."
                type="search"
                value={searchParam}
                onChange={handleSearch}
                className={classes.searchField}
                fullWidth
                variant="outlined"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search style={{ color: "#666666" }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Button
                className={classes.addButton}
                fullWidth
                variant="contained"
                onClick={handleOpenQueueModal}
                startIcon={<Add />}
              >
                {i18n.t("queues.buttons.add")}
              </Button>
            </Grid>
          </Grid>
        </div>

        {/* Main Metrics Section */}
        <div className={classes.metricsSection}>
          <div className={classes.sectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
              <rect x="3" y="3" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
              <rect x="14" y="3" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
              <rect x="3" y="14" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
              <rect x="14" y="14" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
            </svg>
            Indicadores Principais
          </div>
          
          <Grid container spacing={2}>
            <Grid item xs={6} sm={6} md={3}>
              <SimpleCard
                icon="queue"
                backgroundIcon="queue"
                title="Total de Filas"
                value={stats.total}
                cardClass={classes.totalCard}
                loading={loading}
                iconColor="#0D3999"
              />
            </Grid>

            <Grid item xs={6} sm={6} md={3}>
              <SimpleCard
                icon="chat"
                backgroundIcon="chat"
                title="Com Saudação"
                value={stats.withGreeting}
                cardClass={classes.greetingCard}
                loading={loading}
                iconColor="#16a34a"
              />
            </Grid>

            <Grid item xs={6} sm={6} md={3}>
              <SimpleCard
                icon="sort"
                backgroundIcon="sort"
                title="Com Ordem"
                value={stats.withOrderQueue}
                cardClass={classes.orderCard}
                loading={loading}
                iconColor="#f59e0b"
              />
            </Grid>

            <Grid item xs={6} sm={6} md={3}>
              <SimpleCard
                icon="label"
                backgroundIcon="label"
                title="Filas Ativas"
                value={stats.active}
                cardClass={classes.activeCard}
                loading={loading}
                iconColor="#a855f7"
              />
            </Grid>
          </Grid>
        </div>

        {/* Queues Table */}
        <div className={classes.tableCard}>
          <Table className={classes.queuesTable}>
            <TableHead>
              <TableRow>
                <TableCell align="center">
                  <Box display="flex" alignItems="center" justifyContent="center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                      <path d="M20.59 13.41L13.42 20.58C13.2343 20.766 13.0137 20.9135 12.7709 21.0141C12.5281 21.1148 12.2678 21.1666 12.005 21.1666C11.7422 21.1666 11.4819 21.1148 11.2391 21.0141C10.9963 20.9135 10.7757 20.766 10.59 20.58L2 12V2H12L20.59 10.59C20.9625 10.9647 21.1716 11.4716 21.1716 12C21.1716 12.5284 20.9625 13.0353 20.59 13.41Z" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="7" cy="7" r="1.5" fill="#666666" />
                    </svg>
                    <span>{i18n.t("queues.table.ID")}</span>
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <Box display="flex" alignItems="center" justifyContent="center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                      <path d="M3 6H21M3 12H21M3 18H21" stroke="#666666" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <span>{i18n.t("queues.table.name")}</span>
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <Box display="flex" alignItems="center" justifyContent="center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                      <circle cx="12" cy="12" r="10" stroke="#666666" strokeWidth="2" />
                      <path d="M12 8V12L15 15" stroke="#666666" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <span>{i18n.t("queues.table.color")}</span>
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <Box display="flex" alignItems="center" justifyContent="center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                      <path d="M3 6H13M3 12H11M3 18H13M17 8L21 12L17 16" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{i18n.t("queues.table.orderQueue")}</span>
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <Box display="flex" alignItems="center" justifyContent="center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                      <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{i18n.t("queues.table.greeting")}</span>
                  </Box>
                </TableCell>
                <TableCell align="center">
                  Ações
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredQueues.length > 0 ? (
                <>
                  {filteredQueues.map((queue) => (
                    <TableRow key={queue.id} hover>
                      <TableCell align="center">
                        <Typography className={classes.queueId}>
                          #{queue.id}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography className={classes.queueName}>
                          {queue.name || "Sem nome"}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Box display="flex" justifyContent="center">
                          <div
                            className={classes.colorIndicator}
                            style={{
                              backgroundColor: queue.color || "#cccccc",
                            }}
                          />
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Typography className={classes.queueText}>
                          {queue.orderQueue || "Não definido"}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography className={classes.queueText}>
                          {queue.greetingMessage || "Não definido"}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Box display="flex" gap={0.5} justifyContent="center">
                          <IconButton
                            size="small"
                            onClick={() => handleEditQueue(queue)}
                            className={classes.editIcon}
                            title="Editar"
                          >
                            <Edit fontSize="small" />
                          </IconButton>

                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedQueue(queue);
                              setConfirmModalOpen(true);
                            }}
                            className={classes.deleteIcon}
                            title="Deletar"
                          >
                            <DeleteOutline fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                  {loading && <TableRowSkeleton columns={6} />}
                </>
              ) : (
                !loading && (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Box className={classes.emptyState}>
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" style={{ marginBottom: "16px" }}>
                          <path d="M3 6H21M3 12H21M3 18H21" stroke="#d2d0ce" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        <Typography variant="h6" style={{ marginBottom: 8, color: "#666666", fontWeight: 600, fontSize: "16px", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                          {searchParam ? "Nenhuma fila encontrada" : "Nenhuma fila cadastrada"}
                        </Typography>
                        <Typography variant="body2" style={{ color: "#999999", fontSize: "14px", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                          {searchParam ? "Tente ajustar sua busca" : "Crie sua primeira fila para começar"}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                )
              )}
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  );
};

export default Queues;
