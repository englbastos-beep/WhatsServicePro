import React, { useState, useEffect, useReducer, useContext } from "react";
import { toast } from "react-toastify";
import n8n from "../../assets/n8n.png";
import dialogflow from "../../assets/dialogflow.png";
import webhooks from "../../assets/webhook.png";
import typebot from "../../assets/typebot.jpg";
import flowbuilder from "../../assets/flowbuilders.png";

import { makeStyles } from "@material-ui/core/styles";

import {
  Avatar,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  Box
} from "@material-ui/core";

import {
  DeleteOutline,
  Edit
} from "@material-ui/icons";

import SearchIcon from "@material-ui/icons/Search";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import IntegrationModal from "../../components/QueueIntegrationModal";
import ConfirmationModal from "../../components/ConfirmationModal";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import usePlans from "../../hooks/usePlans";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import ForbiddenPage from "../../components/ForbiddenPage";

const reducer = (state, action) => {
  if (action.type === "LOAD_INTEGRATIONS") {
    const queueIntegration = action.payload;
    const newIntegrations = [];

    queueIntegration.forEach((integration) => {
      const integrationIndex = state.findIndex((u) => u.id === integration.id);
      if (integrationIndex !== -1) {
        state[integrationIndex] = integration;
      } else {
        newIntegrations.push(integration);
      }
    });

    return [...state, ...newIntegrations];
  }

  if (action.type === "UPDATE_INTEGRATIONS") {
    const queueIntegration = action.payload;
    const integrationIndex = state.findIndex((u) => u.id === queueIntegration.id);

    if (integrationIndex !== -1) {
      state[integrationIndex] = queueIntegration;
      return [...state];
    } else {
      return [queueIntegration, ...state];
    }
  }

  if (action.type === "DELETE_INTEGRATION") {
    const integrationId = action.payload;

    const integrationIndex = state.findIndex((u) => u.id === integrationId);
    if (integrationIndex !== -1) {
      state.splice(integrationIndex, 1);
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
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  searchField: {
    width: "300px",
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
  },
  addButton: {
    padding: "10px 32px",
    background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.3s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
    height: "42px",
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
  tableCard: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    marginTop: "24px",
  },
  integrationsTable: {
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
  avatar: {
    width: "140px",
    height: "40px",
    borderRadius: 8,
  },
  actionButtons: {
    display: "flex",
    gap: "8px",
    justifyContent: "center",
  },
  iconButton: {
    padding: "8px",
    borderRadius: "8px",
    transition: "all 0.2s ease",
    "&:hover": {
      background: "#f5f5f5",
      transform: "scale(1.1)",
    },
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "48px",
  },
  emptyStateIcon: {
    marginBottom: "12px",
    opacity: 0.3,
  },
  emptyStateText: {
    fontSize: "16px",
    fontWeight: 600,
    color: "#666666",
    marginBottom: "8px",
  },
  emptyStateSubtext: {
    fontSize: "14px",
    color: "#999999",
  },
}));

const QueueIntegration = () => {
  const classes = useStyles();

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [queueIntegration, dispatch] = useReducer(reducer, []);
  const { user, socket } = useContext(AuthContext);

  const { getPlanCompany } = usePlans();
  const companyId = user.companyId;
  const history = useHistory();

  useEffect(() => {
    async function fetchData() {
      const planConfigs = await getPlanCompany(undefined, companyId);
      if (!planConfigs.plan.useIntegrations) {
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
      const fetchIntegrations = async () => {
        try {
          const { data } = await api.get("/queueIntegration/", {
            params: { searchParam, pageNumber },
          });
          dispatch({ type: "LOAD_INTEGRATIONS", payload: data.queueIntegrations });
          setHasMore(data.hasMore);
          setLoading(false);
        } catch (err) {
          toastError(err);
        }
      };
      fetchIntegrations();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

  useEffect(() => {
    const onQueueEvent = (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_INTEGRATIONS", payload: data.queueIntegration });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_INTEGRATION", payload: +data.integrationId });
      }
    };

    socket.on(`company-${companyId}-queueIntegration`, onQueueEvent);
    return () => {
      socket.off(`company-${companyId}-queueIntegration`, onQueueEvent);
    };
  }, []);

  const handleOpenUserModal = () => {
    setSelectedIntegration(null);
    setUserModalOpen(true);
  };

  const handleCloseIntegrationModal = () => {
    setSelectedIntegration(null);
    setUserModalOpen(false);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditIntegration = (queueIntegration) => {
    setSelectedIntegration(queueIntegration);
    setUserModalOpen(true);
  };

  const handleDeleteIntegration = async (integrationId) => {
    try {
      await api.delete(`/queueIntegration/${integrationId}`);
      toast.success(i18n.t("queueIntegration.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingUser(null);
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

  if (user.profile === "user") {
    return <ForbiddenPage />;
  }

  return (
    <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <ConfirmationModal
        title={
          deletingUser &&
          `${i18n.t("queueIntegration.confirmationModal.deleteTitle")} ${deletingUser.name}?`
        }
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={() => handleDeleteIntegration(deletingUser.id)}
      >
        {i18n.t("queueIntegration.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <IntegrationModal
        open={userModalOpen}
        onClose={handleCloseIntegrationModal}
        aria-labelledby="form-dialog-title"
        integrationId={selectedIntegration && selectedIntegration.id}
      />

      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>
              {i18n.t("queueIntegration.title")}
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Gerencie suas integrações de fila • {queueIntegration.length} {queueIntegration.length === 1 ? 'integração' : 'integrações'}
            </Typography>
          </div>
          <div className={classes.headerActions}>
            <TextField
              className={classes.searchField}
              placeholder={i18n.t("queueIntegration.searchPlaceholder")}
              type="search"
              value={searchParam}
              onChange={handleSearch}
              variant="outlined"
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
              onClick={handleOpenUserModal}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ marginRight: "8px" }}>
                <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {i18n.t("queueIntegration.buttons.add")}
            </Button>
          </div>
        </div>
      </header>

      <main className={classes.container}>
        <div className={classes.tableCard} onScroll={handleScroll}>
          <Table className={classes.integrationsTable}>
            <TableHead>
              <TableRow>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="3" width="8" height="8" rx="2" stroke="#666666" strokeWidth="2" />
                      <rect x="13" y="3" width="8" height="8" rx="2" stroke="#666666" strokeWidth="2" />
                      <rect x="3" y="13" width="8" height="8" rx="2" stroke="#666666" strokeWidth="2" />
                      <rect x="13" y="13" width="8" height="8" rx="2" stroke="#666666" strokeWidth="2" />
                    </svg>
                    <span>Tipo</span>
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="#666666" strokeWidth="2" />
                      <text x="12" y="16" textAnchor="middle" fill="#666666" fontSize="10" fontWeight="bold">#</text>
                    </svg>
                    <span>{i18n.t("queueIntegration.table.id")}</span>
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M4 7H20M4 12H20M4 17H20" stroke="#666666" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <span>{i18n.t("queueIntegration.table.name")}</span>
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="1" fill="#666666" />
                      <circle cx="12" cy="6" r="1" fill="#666666" />
                      <circle cx="12" cy="18" r="1" fill="#666666" />
                    </svg>
                    <span>Ações</span>
                  </Box>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {queueIntegration.length > 0 ? (
                queueIntegration.map((integration) => (
                  <TableRow key={integration.id}>
                    <TableCell>
                      {integration.type === "dialogflow" && (
                        <Avatar src={dialogflow} className={classes.avatar} />
                      )}
                      {integration.type === "n8n" && (
                        <Avatar src={n8n} className={classes.avatar} />
                      )}
                      {integration.type === "webhook" && (
                        <Avatar src={webhooks} className={classes.avatar} />
                      )}
                      {integration.type === "typebot" && (
                        <Avatar src={typebot} className={classes.avatar} />
                      )}
                      {integration.type === "flowbuilder" && (
                        <Avatar src={flowbuilder} className={classes.avatar} />
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <strong>#{integration.id}</strong>
                    </TableCell>
                    <TableCell align="center">
                      <strong>{integration.name}</strong>
                    </TableCell>
                    <TableCell align="center">
                      <div className={classes.actionButtons}>
                        <Tooltip title="Editar">
                          <IconButton
                            className={classes.iconButton}
                            size="small"
                            onClick={() => handleEditIntegration(integration)}
                          >
                            <Edit style={{ color: "#0D3999" }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Excluir">
                          <IconButton
                            className={classes.iconButton}
                            size="small"
                            onClick={() => {
                              setConfirmModalOpen(true);
                              setDeletingUser(integration);
                            }}
                          >
                            <DeleteOutline style={{ color: "#dc2626" }} />
                          </IconButton>
                        </Tooltip>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4}>
                    <div className={classes.emptyState}>
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" className={classes.emptyStateIcon}>
                        <rect x="3" y="3" width="8" height="8" rx="2" stroke="#d2d0ce" strokeWidth="2" />
                        <rect x="13" y="3" width="8" height="8" rx="2" stroke="#d2d0ce" strokeWidth="2" />
                        <rect x="3" y="13" width="8" height="8" rx="2" stroke="#d2d0ce" strokeWidth="2" />
                        <rect x="13" y="13" width="8" height="8" rx="2" stroke="#d2d0ce" strokeWidth="2" />
                      </svg>
                      <div className={classes.emptyStateText}>
                        {loading ? "Carregando integrações..." : "Nenhuma integração encontrada"}
                      </div>
                      {!loading && (
                        <div className={classes.emptyStateSubtext}>
                          Clique em "Adicionar" para criar sua primeira integração
                        </div>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {loading && <TableRowSkeleton columns={4} />}
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  );
};

export default QueueIntegration;