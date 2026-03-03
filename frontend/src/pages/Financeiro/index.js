import React, { useState, useEffect, useReducer } from "react";
import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Button from "@material-ui/core/Button";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import TableContainer from "@material-ui/core/TableContainer";
import Container from "@material-ui/core/Container";
import Typography from "@material-ui/core/Typography";
import Box from "@material-ui/core/Box";
import Chip from "@material-ui/core/Chip";
import CircularProgress from "@material-ui/core/CircularProgress";
import SubscriptionModal from "../../components/SubscriptionModal";
import api from "../../services/api";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import toastError from "../../errors/toastError";
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ReceiptIcon from '@material-ui/icons/Receipt';
import EventIcon from '@material-ui/icons/Event';
import PeopleIcon from '@material-ui/icons/People';
import DeviceHubIcon from '@material-ui/icons/DeviceHub';
import QueueIcon from '@material-ui/icons/Queue';
import InfoIcon from '@material-ui/icons/Info';
import CheckCircleIcon from '@material-ui/icons/CheckCircle';
import WarningIcon from '@material-ui/icons/Warning';
import ErrorIcon from '@material-ui/icons/Error';

import moment from "moment";

const reducer = (state, action) => {
  if (action.type === "LOAD_INVOICES") {
    const invoices = action.payload;
    const newUsers = [];

    invoices.forEach((user) => {
      const userIndex = state.findIndex((u) => u.id === user.id);
      if (userIndex !== -1) {
        state[userIndex] = user;
      } else {
        newUsers.push(user);
      }
    });

    return [...state, ...newUsers];
  }

  if (action.type === "UPDATE_USERS") {
    const user = action.payload;
    const userIndex = state.findIndex((u) => u.id === user.id);

    if (userIndex !== -1) {
      state[userIndex] = user;
      return [...state];
    } else {
      return [user, ...state];
    }
  }

  if (action.type === "DELETE_USER") {
    const userId = action.payload;

    const userIndex = state.findIndex((u) => u.id === userId);
    if (userIndex !== -1) {
      state.splice(userIndex, 1);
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
    marginBottom: "32px",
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
    alignItems: "center",
    gap: "16px",
  },
  headerTitle: {
    fontWeight: 700,
    fontSize: "22px",
    color: "#1a1a1a",
    marginBottom: "2px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  headerSubtitle: {
    fontSize: "13px",
    color: "#666666",
    fontWeight: 500,
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  tableCard: {
    borderRadius: "12px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    border: "1px solid #e0e0e0",
    overflow: "hidden",
    transition: "all 0.3s ease",
    "&:hover": {
      boxShadow: "0 6px 20px rgba(0, 0, 0, 0.12)",
      transform: "translateY(-2px)",
    },
  },
  invoicesTable: {
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    "& .MuiTableHead-root": {
      backgroundColor: "#f5f5f5",
    },
    "& .MuiTableCell-head": {
      fontWeight: 700,
      color: "#666666",
      borderBottom: "2px solid #0D3999",
      fontSize: "12px",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      padding: "12px 16px",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    "& .MuiTableRow-root": {
      transition: "background-color 0.2s ease",
      "&:hover": {
        backgroundColor: "#f9f9f9",
      },
    },
    "& .MuiTableCell-root": {
      borderBottom: "1px solid #e0e0e0",
      padding: "16px",
      color: "#333333",
      fontSize: "14px",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
  },
  statusChip: {
    fontWeight: 700,
    minWidth: "100px",
    borderRadius: "8px",
    fontSize: "12px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)",
  },
  paidChip: {
    backgroundColor: "rgba(34, 197, 94, 0.15)",
    color: "#16a34a",
    border: "1px solid rgba(34, 197, 94, 0.3)",
  },
  openChip: {
    backgroundColor: "rgba(13, 57, 153, 0.15)",
    color: "#0D3999",
    border: "1px solid rgba(13, 57, 153, 0.3)",
  },
  overdueChip: {
    backgroundColor: "rgba(220, 38, 38, 0.15)",
    color: "#dc2626",
    border: "1px solid rgba(220, 38, 38, 0.3)",
  },
  payButton: {
    background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
    borderRadius: "8px",
    padding: "8px 20px",
    color: "white",
    fontWeight: 700,
    textTransform: "none",
    fontSize: "12px",
    boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
    transition: "all 0.3s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    "&:hover": {
      background: "linear-gradient(135deg, #0A2C7A 0%, #08215C 100%)",
      boxShadow: "0 6px 20px rgba(13, 57, 153, 0.4)",
      transform: "translateY(-2px)",
    },
  },
  paidButton: {
    background: "#16a34a",
    borderRadius: "8px",
    padding: "8px 20px",
    color: "white",
    fontWeight: 700,
    textTransform: "none",
    fontSize: "12px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    cursor: "default",
    opacity: 0.7,
    "&:hover": {
      background: "#16a34a",
    },
  },
  valueCell: {
    fontWeight: 700,
    fontSize: "15px",
    color: "#16a34a",
  },
  overdueRow: {
    backgroundColor: "#fee2e2 !important",
    "&:hover": {
      backgroundColor: "#fecaca !important",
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
    padding: "64px 32px",
    color: "#666666",
  },
  emptyIcon: {
    fontSize: "64px",
    color: "#d2d0ce",
    marginBottom: "16px",
    opacity: 0.3,
  },
  countChip: {
    backgroundColor: "rgba(13, 57, 153, 0.15)",
    color: "#0D3999",
    fontWeight: 700,
    fontSize: "13px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 2px 6px rgba(13, 57, 153, 0.2)",
  },
}));

const Invoices = () => {
  const classes = useStyles();

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [searchParam, ] = useState("");
  const [invoices, dispatch] = useReducer(reducer, []);
  const [storagePlans, setStoragePlans] = React.useState([]);
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);

  const handleOpenContactModal = (invoices) => {
    setStoragePlans(invoices);
    setSelectedContactId(null);
    setContactModalOpen(true);
  };

  const handleCloseContactModal = () => {
    setSelectedContactId(null);
    setContactModalOpen(false);
  };

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchInvoices = async () => {
        try {
          const { data } = await api.get("/invoices/all", {
            params: { searchParam, pageNumber },
          });

          dispatch({ type: "LOAD_INVOICES", payload: data });
          setHasMore(data.hasMore);
          setLoading(false);
        } catch (err) {
          toastError(err);
        }
      };
      fetchInvoices();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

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

  const rowStyle = (record) => {
    const hoje = moment(moment()).format("DD/MM/yyyy");
    const vencimento = moment(record.dueDate).format("DD/MM/yyyy");
    var diff = moment(vencimento, "DD/MM/yyyy").diff(moment(hoje, "DD/MM/yyyy"));
    var dias = moment.duration(diff).asDays();
    if (dias < 0 && record.status !== "paid") {
      return classes.overdueRow;
    }
    return {};
  };

  const rowStatus = (record) => {
    const hoje = moment(moment()).format("DD/MM/yyyy");
    const vencimento = moment(record.dueDate).format("DD/MM/yyyy");
    var diff = moment(vencimento, "DD/MM/yyyy").diff(moment(hoje, "DD/MM/yyyy"));
    var dias = moment.duration(diff).asDays();
    const status = record.status;
    if (status === "paid") {
      return "Pago";
    }
    if (dias < 0) {
      return "Vencido";
    } else {
      return "Em Aberto"
    }
  }

  const getStatusChip = (record) => {
    const status = rowStatus(record);
    let chipClass = classes.statusChip;
    let icon;
    
    switch(status) {
      case "Pago":
        chipClass += ` ${classes.paidChip}`;
        icon = <CheckCircleIcon style={{ fontSize: 16 }} />;
        break;
      case "Vencido":
        chipClass += ` ${classes.overdueChip}`;
        icon = <ErrorIcon style={{ fontSize: 16 }} />;
        break;
      default:
        chipClass += ` ${classes.openChip}`;
        icon = <WarningIcon style={{ fontSize: 16 }} />;
    }
    
    return <Chip label={status} className={chipClass} icon={icon} size="small" />;
  };
  
  return (
    <div style={{ 
      backgroundColor: "#f5f5f5", 
      minHeight: "100vh",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    }}>
      <SubscriptionModal
        open={contactModalOpen}
        onClose={handleCloseContactModal}
        aria-labelledby="form-dialog-title"
        Invoice={storagePlans}
        contactId={selectedContactId}
      />

      {/* Header */}
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <div>
              <Typography className={classes.headerTitle}>
                Faturas
                <Chip 
                  label={invoices.length} 
                  className={classes.countChip} 
                  size="small"
                />
              </Typography>
              <Typography className={classes.headerSubtitle}>
                Gerencie todas as faturas e pagamentos do sistema
              </Typography>
            </div>
          </div>
        </div>
      </header>

      <main className={classes.container} style={{ position: "relative", zIndex: 1 }}>
        {/* Invoices Table */}
        <Paper className={classes.tableCard} elevation={0} onScroll={handleScroll}>
          <TableContainer style={{ maxHeight: 600, overflowY: "auto" }}>
            <Table size="small" className={classes.invoicesTable}>
              <TableHead>
                <TableRow>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
                        <circle cx="12" cy="12" r="10" stroke="#666666" strokeWidth="2" />
                        <path d="M12 16V12M12 8H12.01" stroke="#666666" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                      Detalhes
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
                        <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="9" cy="7" r="4" stroke="#666666" strokeWidth="2" />
                      </svg>
                      Usuários
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
                        <circle cx="12" cy="12" r="3" stroke="#666666" strokeWidth="2" />
                        <circle cx="12" cy="12" r="10" stroke="#666666" strokeWidth="2" />
                      </svg>
                      Conexões
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
                        <rect x="3" y="3" width="7" height="7" stroke="#666666" strokeWidth="2" />
                        <rect x="14" y="3" width="7" height="7" stroke="#666666" strokeWidth="2" />
                        <rect x="14" y="14" width="7" height="7" stroke="#666666" strokeWidth="2" />
                        <rect x="3" y="14" width="7" height="7" stroke="#666666" strokeWidth="2" />
                      </svg>
                      Filas
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
                        <circle cx="12" cy="12" r="10" stroke="#666666" strokeWidth="2" />
                        <path d="M12 6V12L16 14" stroke="#666666" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                      Valor
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
                        <rect x="3" y="4" width="18" height="18" rx="2" stroke="#666666" strokeWidth="2" />
                        <line x1="16" y1="2" x2="16" y2="6" stroke="#666666" strokeWidth="2" strokeLinecap="round" />
                        <line x1="8" y1="2" x2="8" y2="6" stroke="#666666" strokeWidth="2" strokeLinecap="round" />
                        <line x1="3" y1="10" x2="21" y2="10" stroke="#666666" strokeWidth="2" />
                      </svg>
                      Data Venc.
                    </Box>
                  </TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="center">Ação</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.length > 0 ? (
                  <>
                    {invoices.map((invoice) => (
                      <TableRow key={invoice.id} className={rowStyle(invoice)}>
                        <TableCell align="center">
                          <Typography variant="body2" style={{ fontWeight: 500, color: "#333333" }}>
                            {invoice.detail}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" style={{ fontWeight: 600, color: "#0D3999" }}>
                            {invoice.users}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" style={{ fontWeight: 600, color: "#a855f7" }}>
                            {invoice.connections}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" style={{ fontWeight: 600, color: "#f59e0b" }}>
                            {invoice.queues}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography className={classes.valueCell}>
                            {invoice.value.toLocaleString('pt-br', { style: 'currency', currency: 'BRL' })}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" style={{ fontWeight: 500, color: "#333333", fontFamily: "monospace", fontSize: "12px" }}>
                            {moment(invoice.dueDate).format("DD/MM/YYYY")}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          {getStatusChip(invoice)}
                        </TableCell>
                        <TableCell align="center">
                          {rowStatus(invoice) !== "Pago" ? (
                            <Button
                              startIcon={<AttachMoneyIcon />}
                              size="small"
                              variant="contained"
                              className={classes.payButton}
                              onClick={() => handleOpenContactModal(invoice)}
                            >
                              PAGAR
                            </Button>
                          ) : (
                            <Button
                              startIcon={<CheckCircleIcon />}
                              size="small"
                              variant="contained"
                              className={classes.paidButton}
                              disabled
                            >
                              PAGO
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {loading && <TableRowSkeleton columns={8} />}
                  </>
                ) : (
                  !loading && (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        <Box className={classes.emptyState}>
                          <ReceiptIcon className={classes.emptyIcon} />
                          <Typography variant="h6" style={{ marginBottom: 8, fontWeight: 600, color: "#333333", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                            Nenhuma fatura encontrada
                          </Typography>
                          <Typography variant="body2" style={{ color: "#999999", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                            Não há faturas para exibir no momento
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )
                )}
                {loading && invoices.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <Box className={classes.loadingContainer}>
                        <CircularProgress size={40} style={{ color: "#0D3999" }} />
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </main>
    </div>
  );
};

export default Invoices;