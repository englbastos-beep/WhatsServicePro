import React, { useState, useEffect, useContext } from "react";
import { toast } from "react-toastify";
import { useHistory } from "react-router-dom";
import * as XLSX from 'xlsx';
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { Can } from "../../components/Can";
import { 
  CircularProgress, 
  FormControl, 
  FormControlLabel, 
  InputLabel, 
  MenuItem, 
  Select, 
  Switch, 
  TextField, 
  Tooltip,
  Container,
  Paper,
  Grid,
  Typography,
  Box,
  Card,
  CardContent,
  IconButton,
  Chip
} from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import { UsersFilter } from "../../components/UsersFilter";
import { TagsFilter } from "../../components/TagsFilter";
import { WhatsappsFilter } from "../../components/WhatsappsFilter";
import { StatusFilter } from "../../components/StatusFilter";
import useDashboard from "../../hooks/useDashboard";
import QueueSelectCustom from "../../components/QueueSelectCustom";
import moment from "moment";
import ShowTicketLogModal from "../../components/ShowTicketLogModal";
import { 
  Facebook, 
  Forward, 
  History, 
  Instagram, 
  SaveAlt, 
  Visibility, 
  WhatsApp,
  Assessment,
  FilterList as FilterListIcon,
  Schedule,
  Person,
  ContactPhone,
  Queue as QueueIcon,
  CalendarToday,
  Timer,
  Stars
} from "@material-ui/icons";
import Autocomplete, { createFilterOptions } from "@material-ui/lab/Autocomplete";
import { Helmet } from "react-helmet";
import ButtonWithSpinner from "../../components/ButtonWithSpinner";

const useStyles = makeStyles((theme) => ({
  container: {
    paddingTop: "32px",
    paddingBottom: "32px",
    maxWidth: "1600px",
    margin: "0 auto",
    padding: "32px 40px",
  },
  mainContainer: {
    backgroundColor: "#f5f5f5",
    minHeight: "100vh",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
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
  filtersSection: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  filterTabs: {
    display: "flex",
    gap: "8px",
    marginBottom: "20px",
    borderBottom: "2px solid #f0f0f0",
    paddingBottom: "12px",
  },
  filterTab: {
    padding: "10px 24px",
    background: "transparent",
    border: "none",
    borderRadius: "8px 8px 0 0",
    fontSize: "14px",
    fontWeight: 600,
    color: "#666666",
    cursor: "pointer",
    transition: "all 0.3s ease",
    position: "relative",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    "&:hover": {
      background: "#f5f5f5",
      color: "#0D3999",
    },
  },
  filterTabActive: {
    background: "#0D3999",
    color: "#ffffff",
    boxShadow: "0 2px 8px rgba(13, 57, 153, 0.3)",
  },
  filterContent: {
    display: "none",
  },
  filterContentActive: {
    display: "block",
    animation: "$fadeIn 0.3s ease",
  },
  "@keyframes fadeIn": {
    from: { opacity: 0, transform: "translateY(-10px)" },
    to: { opacity: 1, transform: "translateY(0)" },
  },
  formControl: {
    minWidth: "100%",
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
  textField: {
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
  },
  dateLabel: {
    fontSize: "12px",
    fontWeight: 700,
    color: "#666666",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "8px",
  },
  filterButton: {
    padding: "14px 32px",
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
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  exportButton: {
    padding: "14px 32px",
    background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.3s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 4px 12px rgba(22, 163, 74, 0.3)",
    height: "42px",
    textTransform: "none",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 20px rgba(22, 163, 74, 0.4)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  // Novos estilos para os cards compactos e modernos
  ticketsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))",
    gap: "20px",
    marginTop: "24px",
  },
  ticketCard: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "20px",
    transition: "all 0.3s ease",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.06)",
    position: "relative",
    cursor: "pointer",
    "&:hover": {
      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12)",
      transform: "translateY(-4px)",
      borderColor: "#0D3999",
    },
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    paddingBottom: "12px",
    borderBottom: "2px solid #f0f0f0",
  },
  ticketNumber: {
    fontSize: "18px",
    fontWeight: 700,
    color: "#0D3999",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  statusChip: {
    fontWeight: 600,
    minWidth: "80px",
    borderRadius: "6px",
    textTransform: "uppercase",
    fontSize: "10px",
    letterSpacing: "0.5px",
    height: "24px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  statusOpen: {
    backgroundColor: "rgba(22, 163, 74, 0.15)",
    color: "#16a34a",
    border: "2px solid rgba(22, 163, 74, 0.3)",
  },
  statusClosed: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    color: "#dc2626",
    border: "2px solid rgba(239, 68, 68, 0.3)",
  },
  statusPending: {
    backgroundColor: "rgba(251, 191, 36, 0.15)",
    color: "#f59e0b",
    border: "2px solid rgba(251, 191, 36, 0.3)",
  },
  cardBody: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  cardRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontSize: "13px",
    color: "#333333",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  cardIcon: {
    color: "#666666",
    fontSize: "18px",
    minWidth: "20px",
  },
  cardLabel: {
    fontWeight: 600,
    color: "#666666",
    minWidth: "85px",
  },
  cardValue: {
    color: "#1a1a1a",
    fontWeight: 500,
    flex: 1,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "16px",
    paddingTop: "12px",
    borderTop: "2px solid #f0f0f0",
  },
  cardActions: {
    display: "flex",
    gap: "8px",
  },
  actionBtn: {
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s ease",
    "&:hover": {
      transform: "scale(1.1)",
    },
  },
  logBtn: {
    background: "rgba(13, 57, 153, 0.1)",
    color: "#0D3999",
    "&:hover": {
      background: "#0D3999",
      color: "#ffffff",
    },
  },
  accessBtn: {
    background: "rgba(22, 163, 74, 0.1)",
    color: "#16a34a",
    "&:hover": {
      background: "#16a34a",
      color: "#ffffff",
    },
  },
  npsChip: {
    fontSize: "12px",
    fontWeight: 700,
    padding: "4px 12px",
    borderRadius: "6px",
    background: "rgba(251, 191, 36, 0.15)",
    color: "#f59e0b",
    border: "2px solid rgba(251, 191, 36, 0.3)",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "300px",
    flexDirection: "column",
    gap: theme.spacing(2),
  },
  loadingCard: {
    background: "white",
    borderRadius: "12px",
    padding: theme.spacing(6),
    textAlign: "center",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    border: "1px solid #e0e0e0",
  },
  paginationContainer: {
    background: "white",
    borderRadius: "12px",
    padding: theme.spacing(3),
    marginTop: theme.spacing(4),
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    border: "1px solid #e0e0e0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: theme.spacing(2),
  },
  pageButton: {
    minWidth: "40px",
    height: "40px",
    borderRadius: "8px",
    border: "2px solid #e0e0e0",
    background: "white",
    color: "#666666",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    "&:hover": {
      borderColor: "#0D3999",
      color: "#0D3999",
      backgroundColor: "#f5f5f5",
      transform: "translateY(-2px)",
    },
  },
  pageButtonActive: {
    background: "#0D3999",
    color: "white",
    borderColor: "#0D3999",
    boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
    "&:hover": {
      background: "#0D3999",
      color: "white",
    },
  },
  pageSelect: {
    padding: theme.spacing(1, 2),
    border: "2px solid #e0e0e0",
    borderRadius: "8px",
    background: "white",
    fontSize: "14px",
    fontWeight: 600,
    outline: "none",
    cursor: "pointer",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    transition: "all 0.2s ease",
    height: "40px",
    "&:hover": {
      backgroundColor: "#f5f5f5",
      borderColor: "#0D3999",
    },
    "&:focus": {
      borderColor: "#0D3999",
      boxShadow: "0 0 0 4px rgba(13, 57, 153, 0.1)",
    },
  },
  switchContainer: {
    display: "flex",
    alignItems: "center",
    background: "#f8f9fa",
    borderRadius: "10px",
    padding: theme.spacing(1, 2),
    border: "2px solid #e0e0e0",
  },
  emptyState: {
    textAlign: "center",
    padding: theme.spacing(6),
    color: "#666666",
    "& svg": {
      fontSize: "64px",
      color: "#d2d0ce",
      marginBottom: theme.spacing(2),
    },
  },
}));

const Reports = () => {
  const history = useHistory();
  const classes = useStyles();
  const { getReport } = useDashboard();
  const { user } = useContext(AuthContext);

  // Estados principais
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalTickets, setTotalTickets] = useState(0);
  const [tickets, setTickets] = useState([]);
  const [activeTab, setActiveTab] = useState('filters');

  // Estados de filtros
  const [searchParam, setSearchParam] = useState("");
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [selectedWhatsapp, setSelectedWhatsapp] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [queueIds, setQueueIds] = useState([]);
  const [userIds, setUserIds] = useState([]);
  const [options, setOptions] = useState([]);
  const [dateFrom, setDateFrom] = useState(moment("1", "D").format("YYYY-MM-DD"));
  const [dateTo, setDateTo] = useState(moment().format("YYYY-MM-DD"));
  const [onlyRated, setOnlyRated] = useState(false);

  // Estados do modal
  const [openTicketMessageDialog, setOpenTicketMessageDialog] = useState(false);
  const [ticketOpen, setTicketOpen] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchContacts = async () => {
        try {
          const { data } = await api.get("contacts", {
            params: { searchParam },
          });
          setOptions(data.contacts);
          setLoading(false);
        } catch (err) {
          setLoading(false);
          toastError(err);
        }
      };
      fetchContacts();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam]);

  // Funções principais
  const exportarGridParaExcel = async () => {
    setLoading(true);
    try {
      const data = await getReport({
        searchParam,
        contactId: selectedContactId,
        whatsappId: JSON.stringify(selectedWhatsapp),
        users: JSON.stringify(userIds),
        queueIds: JSON.stringify(queueIds),
        status: JSON.stringify(selectedStatus),
        dateFrom,
        dateTo,
        page: 1,
        pageSize: 9999999,
        onlyRated: onlyRated ? "true" : "false"
      });

      const ticketsData = data.tickets.map(ticket => {
        const createdAt = new Date(ticket.createdAt);
        const closedAt = new Date(ticket.closedAt);
        const dataFechamento = closedAt.toLocaleDateString();
        const horaFechamento = closedAt.toLocaleTimeString();
        const dataCriacao = createdAt.toLocaleDateString();
        const horaCriacao = createdAt.toLocaleTimeString();

        return {
          id: ticket.id,
          Conexão: ticket.whatsappName,
          Contato: ticket.contactName,
          Usuário: ticket.userName,
          Fila: ticket.queueName,
          Status: ticket.status,
          ÚltimaMensagem: ticket.lastMessage,
          DataAbertura: dataCriacao,
          HoraAbertura: horaCriacao,
          DataFechamento: ticket.closedAt === null ? "" : dataFechamento,
          HoraFechamento: ticket.closedAt === null ? "" : horaFechamento,
          TempoDeAtendimento: ticket.supportTime,
          NPS: ticket.NPS,
        }
      });

      const ws = XLSX.utils.json_to_sheet(ticketsData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'RelatorioDeAtendimentos');
      XLSX.writeFile(wb, 'relatorio-de-atendimentos.xlsx');

      toast.success("Relatório exportado com sucesso!");
    } catch (error) {
      toastError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = async (pageNumber) => {
    setLoading(true);
    try {
      const data = await getReport({
        searchParam,
        contactId: selectedContactId,
        whatsappId: JSON.stringify(selectedWhatsapp),
        users: JSON.stringify(userIds),
        queueIds: JSON.stringify(queueIds),
        status: JSON.stringify(selectedStatus),
        dateFrom,
        dateTo,
        page: pageNumber,
        pageSize: pageSize,
        onlyRated: onlyRated ? "true" : "false"
      });

      setTotalTickets(data.totalTickets.total);
      setHasMore(data.tickets.length === pageSize);
      setTickets(data.tickets);
      setPageNumber(pageNumber);
    } catch (error) {
      toastError(error);
    } finally {
      setLoading(false);
    }
  };

  // Handlers dos filtros
  const handleSelectedUsers = (selecteds) => {
    const users = selecteds.map((t) => t.id);
    setUserIds(users);
  };

  const handleSelectedWhatsapps = (selecteds) => {
    const whatsapp = selecteds.map((t) => t.id);
    setSelectedWhatsapp(whatsapp);
  };

  const handleSelectedStatus = (selecteds) => {
    const statusFilter = selecteds.map((t) => t.status);
    setSelectedStatus(statusFilter);
  };

  // Funções de utilidade
  const IconChannel = (channel) => {
    switch (channel) {
      case "facebook":
        return <Facebook style={{ color: "#3b5998", verticalAlign: "middle" }} />;
      case "instagram":
        return <Instagram style={{ color: "#e1306c", verticalAlign: "middle" }} />;
      case "whatsapp":
        return <WhatsApp style={{ color: "#25d366", verticalAlign: "middle" }} />
      default:
        return "error";
    }
  };

  const getStatusChipClass = (status) => {
    const baseClass = classes.statusChip;
    switch (status?.toLowerCase()) {
      case "open":
      case "aberto":
        return `${baseClass} ${classes.statusOpen}`;
      case "closed":
      case "fechado":
        return `${baseClass} ${classes.statusClosed}`;
      case "pending":
      case "aguardando":
        return `${baseClass} ${classes.statusPending}`;
      default:
        return `${baseClass} ${classes.statusPending}`;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === null) return "N/A";
    return moment(dateString).format("DD/MM/YYYY HH:mm");
  };

  const formatClosedDate = (ticket) => {
    if (ticket?.closedAt && ticket.closedAt !== null) {
      return moment(ticket.closedAt).format("DD/MM/YYYY HH:mm");
    }
    if (ticket?.status === "closed" && ticket?.updatedAt) {
      return moment(ticket.updatedAt).format("DD/MM/YYYY HH:mm");
    }
    return "Em aberto";
  };

  // Autocomplete de contatos
  const renderOption = (option) => {
    if (option.number) {
      return (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {IconChannel(option.channel)}
          <span style={{ fontSize: "0.875rem" }}>
            {option.name} - {option.number}
          </span>
        </div>
      );
    } else {
      return `${i18n.t("newTicketModal.add")} ${option.name}`;
    }
  };

  const handleSelectOption = (e, newValue) => {
    if (newValue) {
      setSelectedContactId(newValue.id);
      setSearchParam("");
    }
  };

  const renderOptionLabel = option => {
    if (option.number) {
      return `${option.name} - ${option.number}`;
    } else {
      return `${option.name}`;
    }
  };

  const filter = createFilterOptions({ trim: true });

  const createAddContactOption = (filterOptions, params) => {
    const filtered = filter(filterOptions, params);
    if (params.inputValue !== "" && !loading && searchParam.length >= 3) {
      filtered.push({ name: `${params.inputValue}` });
    }
    return filtered;
  };

  // Paginação
  const totalPages = Math.ceil(totalTickets / pageSize);
  const renderPaginationButtons = () => {
    const buttons = [];
    const maxButtons = 5;
    let startPage = Math.max(1, pageNumber - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);

    if (endPage - startPage + 1 < maxButtons) {
      startPage = Math.max(1, endPage - maxButtons + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <button
          key={i}
          className={`${classes.pageButton} ${i === pageNumber ? classes.pageButtonActive : ''}`}
          onClick={() => handleFilter(i)}
        >
          {i}
        </button>
      );
    }
    return buttons;
  };

  return (
    <>
      <Helmet>
        <title>Relatórios - Whaticket Pro</title>
      </Helmet>

      {/* Modal de logs */}
      {openTicketMessageDialog && (
        <ShowTicketLogModal
          isOpen={openTicketMessageDialog}
          handleClose={() => setOpenTicketMessageDialog(false)}
          ticketId={ticketOpen.id}
        />
      )}

      <div className={classes.mainContainer}>
        {/* Header */}
        <header className={classes.header}>
          <div className={classes.headerContent}>
            <div className={classes.headerText}>
              <Typography className={classes.headerTitle}>
                {i18n.t("reports.title")}
              </Typography>
              <Typography className={classes.headerSubtitle}>
                Gerencie e exporte relatórios detalhados de atendimentos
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
          
          {/* Seção de Filtros */}
          <div className={classes.filtersSection}>
            {/* Tabs de Filtros */}
            <div className={classes.filterTabs}>
              <button 
                className={`${classes.filterTab} ${activeTab === 'filters' ? classes.filterTabActive : ''}`}
                onClick={() => setActiveTab('filters')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }}>
                  <path d="M22 3H2L10 12.46V19L14 21V12.46L22 3Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
                Filtros Avançados
              </button>
              <button 
                className={`${classes.filterTab} ${activeTab === 'dates' ? classes.filterTabActive : ''}`}
                onClick={() => setActiveTab('dates')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }}>
                  <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
                  <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" />
                </svg>
                Período
              </button>
            </div>

            {/* Conteúdo da aba Filtros Avançados */}
            <div className={`${classes.filterContent} ${activeTab === 'filters' ? classes.filterContentActive : ''}`}>
              <Grid container spacing={3} style={{ marginBottom: "24px" }}>
                {/* Contato */}
                <Grid item xs={12} sm={6} md={4}>
                  <div className={classes.dateLabel}>Contato</div>
                  <Autocomplete
                    fullWidth
                    options={options}
                    loading={loading}
                    clearOnBlur
                    autoHighlight
                    freeSolo
                    size="small"
                    clearOnEscape
                    getOptionLabel={renderOptionLabel}
                    renderOption={renderOption}
                    filterOptions={createAddContactOption}
                    onChange={handleSelectOption}
                    renderInput={params => (
                      <TextField
                        {...params}
                        variant="outlined"
                        size="small"
                        placeholder="Buscar contato..."
                        onChange={e => setSearchParam(e.target.value)}
                        className={classes.textField}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <React.Fragment>
                              {loading ? (
                                <CircularProgress color="inherit" size={20} />
                              ) : null}
                              {params.InputProps.endAdornment}
                            </React.Fragment>
                          ),
                        }}
                      />
                    )}
                  />
                </Grid>

                {/* WhatsApp */}
                <Grid item xs={12} sm={6} md={4}>
                  <div className={classes.dateLabel}>WhatsApp</div>
                  <WhatsappsFilter onFiltered={handleSelectedWhatsapps} />
                </Grid>

                {/* Status */}
                <Grid item xs={12} sm={6} md={4}>
                  <div className={classes.dateLabel}>Status</div>
                  <StatusFilter onFiltered={handleSelectedStatus} />
                </Grid>

                {/* Usuários */}
                <Grid item xs={12} sm={6} md={4}>
                  <div className={classes.dateLabel}>Usuários</div>
                  <UsersFilter onFiltered={handleSelectedUsers} />
                </Grid>

                {/* Filas */}
                <Grid item xs={12} sm={6} md={4}>
                  <div className={classes.dateLabel}>Filas</div>
                  <QueueSelectCustom
                    selectedQueueIds={queueIds}
                    onChange={values => setQueueIds(values)}
                  />
                </Grid>
              </Grid>
            </div>

            {/* Conteúdo da aba Período */}
            <div className={`${classes.filterContent} ${activeTab === 'dates' ? classes.filterContentActive : ''}`}>
              <Grid container spacing={3} style={{ marginBottom: "24px" }}>
                {/* Data Inicial */}
                <Grid item xs={12} sm={6} md={6}>
                  <div className={classes.dateLabel}>Data Inicial</div>
                  <TextField
                    fullWidth
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className={classes.textField}
                    variant="outlined"
                    size="small"
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                {/* Data Final */}
                <Grid item xs={12} sm={6} md={6}>
                  <div className={classes.dateLabel}>Data Final</div>
                  <TextField
                    fullWidth
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className={classes.textField}
                    variant="outlined"
                    size="small"
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            </div>

            {/* Ações */}
            <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" style={{ gap: "16px" }}>
              <Box className={classes.switchContainer}>
                <FormControlLabel
                  control={
                    <Switch
                      color="primary"
                      checked={onlyRated}
                      onChange={() => setOnlyRated(!onlyRated)}
                    />
                  }
                  label={i18n.t("reports.buttons.onlyRated")}
                />
              </Box>

              <Box display="flex" style={{ gap: "16px" }}>
                <ButtonWithSpinner
                  loading={loading}
                  onClick={exportarGridParaExcel}
                  className={classes.exportButton}
                  variant="contained"
                  startIcon={<SaveAlt />}
                >
                  Exportar
                </ButtonWithSpinner>

                <ButtonWithSpinner
                  loading={loading}
                  onClick={() => handleFilter(1)}
                  className={classes.filterButton}
                  variant="contained"
                  startIcon={<FilterListIcon />}
                >
                  {i18n.t("reports.buttons.filter")}
                </ButtonWithSpinner>
              </Box>
            </Box>
          </div>

          {/* Cards dos Tickets */}
          {loading ? (
            <Paper className={classes.loadingCard} elevation={0}>
              <div className={classes.loadingContainer}>
                <CircularProgress size={40} />
                <Typography color="textSecondary" variant="h6" style={{ fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                  Carregando relatórios...
                </Typography>
              </div>
            </Paper>
          ) : tickets.length > 0 ? (
            <div className={classes.ticketsGrid}>
              {tickets.map((ticket) => (
                <div key={ticket.id} className={classes.ticketCard}>
                  {/* Header do Card */}
                  <div className={classes.cardHeader}>
                    <span className={classes.ticketNumber}>#{ticket.id}</span>
                    <Chip 
                      label={ticket.status || "N/A"} 
                      className={getStatusChipClass(ticket.status)}
                      size="small"
                    />
                  </div>

                  {/* Corpo do Card */}
                  <div className={classes.cardBody}>
                    <div className={classes.cardRow}>
                      <WhatsApp className={classes.cardIcon} />
                      <span className={classes.cardLabel}>WhatsApp:</span>
                      <span className={classes.cardValue}>{ticket?.whatsappName || ticket?.whatsapp?.name || "N/A"}</span>
                    </div>

                    <div className={classes.cardRow}>
                      <ContactPhone className={classes.cardIcon} />
                      <span className={classes.cardLabel}>Contato:</span>
                      <span className={classes.cardValue}>{ticket?.contactName || ticket?.contact?.name || "N/A"}</span>
                    </div>

                    <div className={classes.cardRow}>
                      <Person className={classes.cardIcon} />
                      <span className={classes.cardLabel}>Usuário:</span>
                      <span className={classes.cardValue}>{ticket?.userName || ticket?.user?.name || "N/A"}</span>
                    </div>

                    <div className={classes.cardRow}>
                      <QueueIcon className={classes.cardIcon} />
                      <span className={classes.cardLabel}>Fila:</span>
                      <span className={classes.cardValue}>{ticket?.queueName || ticket?.queue?.name || "N/A"}</span>
                    </div>

                    <div className={classes.cardRow}>
                      <CalendarToday className={classes.cardIcon} />
                      <span className={classes.cardLabel}>Abertura:</span>
                      <span className={classes.cardValue}>{formatDate(ticket?.createdAt)}</span>
                    </div>

                    <div className={classes.cardRow}>
                      <Schedule className={classes.cardIcon} />
                      <span className={classes.cardLabel}>Fechamento:</span>
                      <span className={classes.cardValue}>{formatClosedDate(ticket)}</span>
                    </div>

                    <div className={classes.cardRow}>
                      <Timer className={classes.cardIcon} />
                      <span className={classes.cardLabel}>Tempo:</span>
                      <span className={classes.cardValue}>{ticket?.supportTime || "N/A"}</span>
                    </div>
                  </div>

                  {/* Footer do Card */}
                  <div className={classes.cardFooter}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Stars style={{ fontSize: "16px", color: "#f59e0b" }} />
                      <span className={classes.npsChip}>
                        NPS: {ticket?.NPS || "-"}
                      </span>
                    </div>
                    
                    <div className={classes.cardActions}>
                      <Tooltip title="Ver Logs">
                        <button
                          className={`${classes.actionBtn} ${classes.logBtn}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenTicketMessageDialog(true);
                            setTicketOpen(ticket);
                          }}
                        >
                          <History style={{ fontSize: 18 }} />
                        </button>
                      </Tooltip>

                      <Tooltip title="Acessar Ticket">
                        <button
                          className={`${classes.actionBtn} ${classes.accessBtn}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            history.push(`/tickets/${ticket.uuid}`);
                          }}
                        >
                          <Forward style={{ fontSize: 18 }} />
                        </button>
                      </Tooltip>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Paper className={classes.loadingCard} elevation={0}>
              <Box className={classes.emptyState}>
                <Assessment />
                <Typography variant="h6" style={{ marginBottom: "8px", fontWeight: 600, fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                  Nenhum ticket encontrado
                </Typography>
                <Typography variant="body2" style={{ fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                  Ajuste os filtros ou verifique o período selecionado
                </Typography>
              </Box>
            </Paper>
          )}

          {/* Paginação */}
          {!loading && tickets.length > 0 && totalPages > 1 && (
            <Paper className={classes.paginationContainer} elevation={0}>
              <Box display="flex" gap={1}>
                {renderPaginationButtons()}
              </Box>
              
              <Box display="flex" alignItems="center" gap={2}>
                <Typography variant="body2" color="textSecondary" style={{ fontSize: "14px", fontWeight: 600, fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                  {i18n.t("tickets.search.ticketsPerPage")}:
                </Typography>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value)}
                  className={classes.pageSelect}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </Box>

              <Typography variant="body2" color="textSecondary" style={{ fontSize: "14px", fontWeight: 600, fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                Total: {totalTickets} tickets
              </Typography>
            </Paper>
          )}

        </main>
      </div>
    </>
  );
};

export default Reports;