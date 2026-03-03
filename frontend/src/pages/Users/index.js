import React, { useState, useEffect, useReducer, useContext } from "react";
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
import Typography from "@material-ui/core/Typography";
import Box from "@material-ui/core/Box";
import Container from "@material-ui/core/Container";
import TableContainer from "@material-ui/core/TableContainer";
import Chip from "@material-ui/core/Chip";
import Grid from "@material-ui/core/Grid";

import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";
import { AccountCircle } from "@material-ui/icons";
import PeopleIcon from "@material-ui/icons/People";
import FilterListIcon from "@material-ui/icons/FilterList";
import AddIcon from "@material-ui/icons/Add";
import PersonIcon from "@material-ui/icons/Person";
import EmailIcon from "@material-ui/icons/Email";
import LabelIcon from "@material-ui/icons/Label";
import ScheduleIcon from "@material-ui/icons/Schedule";
import WorkIcon from "@material-ui/icons/Work";
import SupervisorAccountIcon from "@material-ui/icons/SupervisorAccount";
import FiberManualRecordIcon from "@material-ui/icons/FiberManualRecord";
import TrendingUpIcon from "@material-ui/icons/TrendingUp";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import whatsappIcon from '../../assets/nopicture.png'

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import UserModal from "../../components/UserModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import { socketConnection } from "../../services/socket";
import UserStatusIcon from "../../components/UserModal/statusIcon";
import { getBackendUrl } from "../../config";
import { AuthContext } from "../../context/Auth/AuthContext";
import { Avatar } from "@material-ui/core";

const backendUrl = getBackendUrl();

const reducer = (state, action) => {
  if (action.type === "LOAD_USERS") {
    const users = action.payload;
    const newUsers = [];

    users.forEach((user) => {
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
  filtersGroup: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  searchField: {
    flex: 1,
    minWidth: "300px",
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
  metricsSection: {
    marginBottom: "32px",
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
  },
  cardContent: {
    position: "relative",
    zIndex: 2,
  },
  cardIcon: {
    width: "44px",
    height: "44px",
    marginBottom: "12px",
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
      color: "#0D3999",
    },
  },
  adminCard: {
    "& $cardIcon": {
      color: "#a855f7",
    },
  },
  userCard: {
    "& $cardIcon": {
      color: "#f59e0b",
    },
  },
  onlineCard: {
    "& $cardIcon": {
      color: "#16a34a",
    },
  },
  
  tableCard: {
    borderRadius: "12px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    border: "1px solid #e0e0e0",
    overflow: "hidden",
    transition: "all 0.3s ease",
  },
  usersTable: {
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    "& .MuiTableHead-root": {
      backgroundColor: "#f5f5f5",
    },
    "& .MuiTableCell-head": {
      fontWeight: 700,
      color: "#1a1a1a",
      borderBottom: "2px solid #0D3999",
      fontSize: "12px",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      padding: "12px 16px",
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
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      fontSize: "14px",
    },
  },
  userName: {
    fontWeight: 600,
    color: "#1a1a1a",
    fontSize: "14px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  userEmail: {
    color: "#666666",
    fontSize: "13px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  profileAdmin: {
    backgroundColor: "rgba(168, 85, 247, 0.15)",
    color: "#a855f7",
    fontWeight: 600,
    borderRadius: "8px",
    fontSize: "12px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    border: "1px solid rgba(168, 85, 247, 0.3)",
  },
  profileUser: {
    backgroundColor: "rgba(13, 57, 153, 0.15)",
    color: "#0D3999",
    fontWeight: 600,
    borderRadius: "8px",
    fontSize: "12px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    border: "1px solid rgba(13, 57, 153, 0.3)",
  },
  userAvatar: {
    width: "40px",
    height: "40px",
    border: "2px solid #e0e0e0",
  },
  avatarDiv: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  workSchedule: {
    fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace",
    backgroundColor: "#f5f5f5",
    padding: "4px 8px",
    borderRadius: "6px",
    fontSize: "12px",
    color: "#333333",
    fontWeight: 600,
  },
  actionButtons: {
    display: "flex",
    gap: "4px",
    justifyContent: "center",
  },
  editIcon: {
    color: "#0D3999",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "rgba(13, 57, 153, 0.1)",
      transform: "scale(1.1)",
    },
  },
  deleteIcon: {
    color: "#dc2626",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "rgba(220, 38, 38, 0.1)",
      transform: "scale(1.1)",
    },
  },
  emptyState: {
    textAlign: "center",
    padding: "64px 32px",
    color: "#666666",
  },
  emptyStateIcon: {
    fontSize: "64px",
    color: "#d2d0ce",
    marginBottom: "16px",
    opacity: 0.6,
  },
  emptyStateTitle: {
    fontSize: "16px",
    fontWeight: 600,
    color: "#1a1a1a",
    marginBottom: "8px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  emptyStateSubtitle: {
    fontSize: "13px",
    color: "#666666",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
}));

const Users = () => {
  const classes = useStyles();

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [users, dispatch] = useReducer(reducer, []);
  const { user: loggedInUser } = useContext(AuthContext)
  const { profileImage } = loggedInUser;

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchUsers = async () => {
        try {
          const { data } = await api.get("/users/", {
            params: { searchParam, pageNumber },
          });
          
          dispatch({ type: "LOAD_USERS", payload: data.users });
          setHasMore(data.hasMore);
          setLoading(false);
        } catch (err) {
          toastError(err);
        }
      };
      fetchUsers();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

  useEffect(() => {
    const companyId = loggedInUser.companyId;
    const socket = socketConnection({ companyId, userId: loggedInUser.id });

    socket.on(`company-${companyId}-user`, (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_USERS", payload: data.user });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_USER", payload: +data.userId });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleOpenUserModal = () => {
    setSelectedUser(null);
    setUserModalOpen(true);
  };

  const handleCloseUserModal = () => {
    setSelectedUser(null);
    setUserModalOpen(false);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setUserModalOpen(true);
  };

  const handleDeleteUser = async (userId) => {
    try {
      await api.delete(`/users/${userId}`);
      toast.success(i18n.t("users.toasts.deleted"));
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

  // FUNÇÃO CORRIGIDA PARA EXIBIR O AVATAR CORRETAMENTE
const renderProfileImage = (user) => {
  // Se for o usuário logado, usa o profileImage do contexto
  if (user.id === loggedInUser.id) {
    return (
      <Avatar 
        src={profileImage ? `${backendUrl}/public/avatar/${profileImage}` : whatsappIcon}
        alt={user.name} 
        className={classes.userAvatar} 
      />
    );
  }
  
  // Para outros usuários, verifica se existe profileImage
  const imageSrc = user.profileImage 
    ? `${backendUrl}/public/avatar/${user.profileImage}`
    : whatsappIcon;
  
  return (
    <Avatar 
      src={imageSrc}
      alt={user.name} 
      className={classes.userAvatar} 
    />
  );
};

  const getProfileChipClass = (profile) => {
    const adminProfiles = ['administrator', 'admin', 'analyst', 'manager', 'coordinator'];
    return adminProfiles.includes(profile) ? classes.profileAdmin : classes.profileUser;
  };

  const getProfileLabel = (profile) => {
    const profileLabels = {
      administrator: 'Administrador',
      admin: 'Supervisor',
      analyst: 'Analista',
      manager: 'Gerente',
      coordinator: 'Coordenador',
      user: 'Atendente',
      assistant: 'Assistente'
    };
    return profileLabels[profile] || profile;
  };

  const getUserStats = () => {
    const total = users.length;
    const admins = users.filter(u => 
      ['administrator', 'admin', 'analyst', 'manager', 'coordinator'].includes(u.profile)
    ).length;
    const regularUsers = users.filter(u => 
      ['user', 'assistant'].includes(u.profile)
    ).length;

    return { total, admins, regularUsers };
  };

  const stats = getUserStats();

  const SimpleCard = ({ icon: Icon, title, value, cardClass }) => (
    <div className={`${classes.modernCard} ${cardClass}`}>
      <Icon className={classes.cardBackgroundIcon} />
      <div className={classes.cardContent}>
        <Icon className={classes.cardIcon} />
        <Typography className={classes.cardTitle}>
          {title}
        </Typography>
        <Typography className={classes.cardValue}>
          {value}
        </Typography>
      </div>
    </div>
  );
  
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
              {i18n.t("users.title")}
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Gerencie usuários e permissões do sistema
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
            deletingUser &&
            `${i18n.t("users.confirmationModal.deleteTitle")} ${deletingUser.name}?`
          }
          open={confirmModalOpen}
          onClose={setConfirmModalOpen}
          onConfirm={() => handleDeleteUser(deletingUser.id)}
        >
          {i18n.t("users.confirmationModal.deleteMessage")}
        </ConfirmationModal>
        
        <UserModal
          open={userModalOpen}
          onClose={handleCloseUserModal}
          aria-labelledby="form-dialog-title"
          userId={selectedUser && selectedUser.id}
        />

        {/* Filters Section */}
        <Paper className={classes.filtersSection} elevation={0}>
          <Typography className={classes.filtersTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
              <path d="M3 4H21M3 4V20M21 4V20M3 20H21M8 8H16M8 12H16M8 16H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Buscar e Gerenciar Usuários
          </Typography>
          
          <div className={classes.filtersGroup}>
            <TextField
              placeholder={i18n.t("contacts.searchPlaceholder")}
              type="search"
              value={searchParam}
              onChange={handleSearch}
              className={classes.searchField}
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
              onClick={handleOpenUserModal}
              startIcon={<AddIcon />}
            >
              {i18n.t("users.buttons.add")}
            </Button>
          </div>
        </Paper>

        {/* Main Metrics Section */}
        <Box className={classes.metricsSection}>
          <Typography className={classes.sectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M22 12H18L15 21L9 3L6 12H2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Indicadores Principais
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <SimpleCard
                icon={PeopleIcon}
                title="Total de Usuários"
                value={stats.total}
                cardClass={classes.totalCard}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <SimpleCard
                icon={SupervisorAccountIcon}
                title="Administradores"
                value={stats.admins}
                cardClass={classes.adminCard}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <SimpleCard
                icon={PersonIcon}
                title="Usuários Regulares"
                value={stats.regularUsers}
                cardClass={classes.userCard}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <SimpleCard
                icon={FiberManualRecordIcon}
                title="Status Online"
                value="Ativo"
                cardClass={classes.onlineCard}
              />
            </Grid>
          </Grid>
        </Box>

        {/* Users Table */}
        <Paper className={classes.tableCard} elevation={0}>
          <TableContainer
            style={{ 
              maxHeight: 600,
              overflowY: "auto"
            }}
            onScroll={handleScroll}
          >
            <Table stickyHeader className={classes.usersTable}>
              <TableHead>
                <TableRow>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <LabelIcon style={{ marginRight: 8, color: "#0D3999", fontSize: 18 }} />
                      {i18n.t("users.table.ID")}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <FiberManualRecordIcon style={{ marginRight: 8, color: "#0D3999", fontSize: 18 }} />
                      {i18n.t("users.table.status")}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <PersonIcon style={{ marginRight: 8, color: "#0D3999", fontSize: 18 }} />
                      Avatar
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <PersonIcon style={{ marginRight: 8, color: "#0D3999", fontSize: 18 }} />
                      {i18n.t("users.table.name")}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <EmailIcon style={{ marginRight: 8, color: "#0D3999", fontSize: 18 }} />
                      {i18n.t("users.table.email")}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <SupervisorAccountIcon style={{ marginRight: 8, color: "#0D3999", fontSize: 18 }} />
                      {i18n.t("users.table.profile")}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <ScheduleIcon style={{ marginRight: 8, color: "#0D3999", fontSize: 18 }} />
                      {i18n.t("users.table.startWork")}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <WorkIcon style={{ marginRight: 8, color: "#0D3999", fontSize: 18 }} />
                      {i18n.t("users.table.endWork")}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    {i18n.t("users.table.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.length > 0 ? (
                  <>
                    {users.map((user) => (
                      <TableRow key={user.id} hover>
                        <TableCell align="center">
                          <Typography variant="body2" style={{ fontWeight: 600, color: "#0D3999" }}>
                            #{user.id}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <UserStatusIcon user={user} />
                        </TableCell>
                        <TableCell align="center">
                          <div className={classes.avatarDiv}>
                            {renderProfileImage(user)}
                          </div>
                        </TableCell>
                        <TableCell align="center">
                          <Typography className={classes.userName}>
                            {user.name}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography className={classes.userEmail}>
                            {user.email}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={getProfileLabel(user.profile)}
                            className={getProfileChipClass(user.profile)}
                            size="small"
                            icon={
                              ['administrator', 'admin', 'analyst', 'manager', 'coordinator'].includes(user.profile)
                                ? <SupervisorAccountIcon fontSize="small" />
                                : <PersonIcon fontSize="small" />
                            }
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Typography className={classes.workSchedule}>
                            {user.startWork}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography className={classes.workSchedule}>
                            {user.endWork}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <div className={classes.actionButtons}>
                            <IconButton
                              size="small"
                              onClick={() => handleEditUser(user)}
                              className={classes.editIcon}
                              title="Editar"
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>

                            <IconButton
                              size="small"
                              onClick={(e) => {
                                setConfirmModalOpen(true);
                                setDeletingUser(user);
                              }}
                              className={classes.deleteIcon}
                              title="Deletar"
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {loading && <TableRowSkeleton columns={9} />}
                  </>
                ) : (
                  !loading && (
                    <TableRow>
                      <TableCell colSpan={9} align="center">
                        <Box className={classes.emptyState}>
                          <PeopleIcon className={classes.emptyStateIcon} />
                          <Typography className={classes.emptyStateTitle}>
                            Nenhum usuário encontrado
                          </Typography>
                          <Typography className={classes.emptyStateSubtitle}>
                            Crie seu primeiro usuário para começar
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </main>
    </div>
  );
};

export default Users;