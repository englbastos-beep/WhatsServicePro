import React, { useEffect, useReducer, useState, useContext } from "react";

import openSocket from "socket.io-client";

import {
  Button,
  IconButton,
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
  Chip,
  Grid,
} from "@material-ui/core";

import { makeStyles } from "@material-ui/core/styles";

import MainContainer from "../../components/MainContainer";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import api from "../../services/api";
import { 
  DeleteOutline, 
  Edit, 
  Search, 
  Add, 
  FilterList,
  Chat,
  Label,
  List,
  Tune,
  Build,
  TrendingUp
} from "@material-ui/icons";
import PromptModal from "../../components/PromptModal";
import { toast } from "react-toastify";
import ConfirmationModal from "../../components/ConfirmationModal";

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
  queueCard: {
    "& $cardIcon": {
      background: "rgba(34, 197, 94, 0.1)",
    },
  },
  tokenCard: {
    "& $cardIcon": {
      background: "rgba(168, 85, 247, 0.1)",
    },
  },
  avgCard: {
    "& $cardIcon": {
      background: "rgba(251, 191, 36, 0.1)",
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
  promptsTable: {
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
  promptName: {
    fontWeight: 600,
    color: "#1a1a1a",
    fontSize: "14px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  queueChip: {
    backgroundColor: "rgba(13, 57, 153, 0.1)",
    color: "#0D3999",
    fontWeight: 600,
    fontSize: "12px",
    borderRadius: "6px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  tokensDisplay: {
    fontFamily: "'Ubuntu', monospace",
    backgroundColor: "#f5f5f5",
    padding: "4px 8px",
    borderRadius: "4px",
    fontSize: "12px",
    color: "#666666",
    fontWeight: 600,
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
  if (action.type === "LOAD_PROMPTS") {
    const prompts = action.payload;
    const newPrompts = [];

    prompts.forEach((prompt) => {
      const promptIndex = state.findIndex((p) => p.id === prompt.id);
      if (promptIndex !== -1) {
        state[promptIndex] = prompt;
      } else {
        newPrompts.push(prompt);
      }
    });

    return [...state, ...newPrompts];
  }

  if (action.type === "UPDATE_PROMPTS") {
    const prompt = action.payload;
    const promptIndex = state.findIndex((p) => p.id === prompt.id);

    if (promptIndex !== -1) {
      state[promptIndex] = prompt;
      return [...state];
    } else {
      return [prompt, ...state];
    }
  }

  if (action.type === "DELETE_PROMPT") {
    const promptId = action.payload;
    const promptIndex = state.findIndex((p) => p.id === promptId);
    if (promptIndex !== -1) {
      state.splice(promptIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const Prompts = () => {
  const classes = useStyles();

  const [prompts, dispatch] = useReducer(reducer, []);
  const [loading, setLoading] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [promptModalOpen, setPromptModalOpen] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/prompt");
        dispatch({ type: "LOAD_PROMPTS", payload: data.prompts });
        setLoading(false);
      } catch (err) {
        toastError(err);
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    const socket = openSocket(process.env.REACT_APP_BACKEND_URL);

    socket.on("prompt", (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_PROMPTS", payload: data.prompt });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_PROMPT", payload: data.promptId });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleOpenPromptModal = () => {
    setPromptModalOpen(true);
    setSelectedPrompt(null);
  };

  const handleClosePromptModal = () => {
    setPromptModalOpen(false);
    setSelectedPrompt(null);
  };

  const handleEditPrompt = (prompt) => {
    setSelectedPrompt(prompt);
    setPromptModalOpen(true);
  };

  const handleCloseConfirmationModal = () => {
    setConfirmModalOpen(false);
    setSelectedPrompt(null);
  };

  const handleDeletePrompt = async (promptId) => {
    try {
      const { data } = await api.delete(`/prompt/${promptId}`);
      toast.info(i18n.t(data.message));
    } catch (err) {
      toastError(err);
    }
    setSelectedPrompt(null);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const filteredPrompts = prompts.filter(prompt => 
    prompt.name?.toLowerCase().includes(searchParam) ||
    prompt.queue?.name?.toLowerCase().includes(searchParam) ||
    prompt.maxTokens?.toString().includes(searchParam)
  );

  const getPromptStats = () => {
    const total = prompts.length;
    const uniqueQueues = [...new Set(prompts.map(p => p.queue?.name).filter(Boolean))].length;
    const totalTokens = prompts.reduce((sum, p) => sum + (parseInt(p.maxTokens) || 0), 0);
    const avgTokens = total > 0 ? Math.round(totalTokens / total) : 0;

    return { total, uniqueQueues, totalTokens, avgTokens };
  };

  const stats = getPromptStats();

  const getIconSVG = (iconType, color, size = "22") => {
    const icons = {
      chat: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      list: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M3 6H21M3 12H21M3 18H21" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      ),
      tune: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M3 17V19H9V17H3M3 5V7H13V5H3M13 21V19H21V17H13V15H11V21H13M7 9V11H3V13H7V15H9V9H7M21 13V11H11V13H21M15 9H17V7H21V5H17V3H15V9Z" fill={color} />
        </svg>
      ),
      build: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M22.7 19L13.6 9.9C14.5 7.6 14 4.9 12.1 3C10.1 1 7.1 0.6 4.7 1.7L9 6L6 9L1.6 4.7C0.4 7.1 0.9 10.1 2.9 12.1C4.8 14 7.5 14.5 9.8 13.6L18.9 22.7C19.3 23.1 19.9 23.1 20.3 22.7L22.6 20.4C23.1 20 23.1 19.3 22.7 19Z" fill={color} />
        </svg>
      ),
    };
    return icons[iconType] || icons.chat;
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

  return (
    <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>
              {i18n.t("prompts.title")}
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Gerencie prompts de IA e configurações de tokens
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
            selectedPrompt &&
            `${i18n.t("prompts.confirmationModal.deleteTitle")} ${selectedPrompt.name}?`
          }
          open={confirmModalOpen}
          onClose={handleCloseConfirmationModal}
          onConfirm={() => handleDeletePrompt(selectedPrompt.id)}
        >
          {i18n.t("prompts.confirmationModal.deleteMessage")}
        </ConfirmationModal>
        
        <PromptModal
          open={promptModalOpen}
          onClose={handleClosePromptModal}
          promptId={selectedPrompt?.id}
        />

        {/* Filters Section */}
        <div className={classes.filtersSection}>
          <Typography className={classes.filtersTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
              <path d="M22 3H2L10 12.46V19L14 21V12.46L22 3Z" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Buscar e Gerenciar Prompts
          </Typography>
          
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={9}>
              <TextField
                placeholder="Buscar por nome, fila ou tokens..."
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
                onClick={handleOpenPromptModal}
                startIcon={<Add />}
              >
                {i18n.t("prompts.buttons.add")}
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
            Estatísticas dos Prompts
          </div>
          
          <Grid container spacing={2}>
            <Grid item xs={6} sm={6} md={3}>
              <SimpleCard
                icon="chat"
                backgroundIcon="chat"
                title="Total de Prompts"
                value={stats.total}
                cardClass={classes.totalCard}
                loading={loading}
                iconColor="#0D3999"
              />
            </Grid>

            <Grid item xs={6} sm={6} md={3}>
              <SimpleCard
                icon="list"
                backgroundIcon="list"
                title="Filas Diferentes"
                value={stats.uniqueQueues}
                cardClass={classes.queueCard}
                loading={loading}
                iconColor="#16a34a"
              />
            </Grid>

            <Grid item xs={6} sm={6} md={3}>
              <SimpleCard
                icon="tune"
                backgroundIcon="tune"
                title="Total Tokens"
                value={stats.totalTokens.toLocaleString()}
                cardClass={classes.tokenCard}
                loading={loading}
                iconColor="#a855f7"
              />
            </Grid>

            <Grid item xs={6} sm={6} md={3}>
              <SimpleCard
                icon="build"
                backgroundIcon="build"
                title="Média Tokens"
                value={stats.avgTokens}
                cardClass={classes.avgCard}
                loading={loading}
                iconColor="#f59e0b"
              />
            </Grid>
          </Grid>
        </div>

        {/* Table Section */}
        <div className={classes.tableCard}>
          <Table className={classes.promptsTable}>
            <TableHead>
              <TableRow>
                <TableCell align="left">
                  <Box display="flex" alignItems="center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                      <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{i18n.t("prompts.table.name")}</span>
                  </Box>
                </TableCell>
                <TableCell align="left">
                  <Box display="flex" alignItems="center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                      <path d="M3 6H21M3 12H21M3 18H21" stroke="#666666" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <span>{i18n.t("prompts.table.queue")}</span>
                  </Box>
                </TableCell>
                <TableCell align="left">
                  <Box display="flex" alignItems="center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                      <path d="M3 17V19H9V17H3M3 5V7H13V5H3M13 21V19H21V17H13V15H11V21H13M7 9V11H3V13H7V15H9V9H7M21 13V11H11V13H21M15 9H17V7H21V5H17V3H15V9Z" fill="#666666" />
                    </svg>
                    <span>{i18n.t("prompts.table.max_tokens")}</span>
                  </Box>
                </TableCell>
                <TableCell align="center">
                  Ações
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPrompts.length > 0 ? (
                <>
                  {filteredPrompts.map((prompt) => (
                    <TableRow key={prompt.id} hover>
                      <TableCell align="left">
                        <Typography className={classes.promptName}>
                          {prompt.name}
                        </Typography>
                      </TableCell>
                      <TableCell align="left">
                        <Chip
                          label={prompt.queue?.name || "Não definida"}
                          className={classes.queueChip}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="left">
                        <Typography className={classes.tokensDisplay}>
                          {prompt.maxTokens ? `${prompt.maxTokens} tokens` : "Não definido"}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Box display="flex" gap={0.5} justifyContent="center">
                          <IconButton
                            size="small"
                            onClick={() => handleEditPrompt(prompt)}
                            className={classes.editIcon}
                            title="Editar"
                          >
                            <Edit fontSize="small" />
                          </IconButton>

                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedPrompt(prompt);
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
                  {loading && <TableRowSkeleton columns={4} />}
                </>
              ) : (
                !loading && (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      <Box className={classes.emptyState}>
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" style={{ marginBottom: "16px" }}>
                          <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="#d2d0ce" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <Typography variant="h6" style={{ marginBottom: 8, color: "#666666", fontWeight: 600, fontSize: "16px", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                          {searchParam ? "Nenhum prompt encontrado" : "Nenhum prompt cadastrado"}
                        </Typography>
                        <Typography variant="body2" style={{ color: "#999999", fontSize: "14px", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                          {searchParam ? "Tente ajustar sua busca" : "Crie seu primeiro prompt para começar"}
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

export default Prompts;