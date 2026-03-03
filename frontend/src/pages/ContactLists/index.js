import React, { useState, useEffect, useReducer, useContext } from "react";
import { toast } from "react-toastify";
import { useHistory } from "react-router-dom";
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
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";
import PeopleIcon from "@material-ui/icons/People";
import DownloadIcon from "@material-ui/icons/GetApp";
import ListIcon from "@material-ui/icons/List";
import FilterListIcon from "@material-ui/icons/FilterList";
import AddIcon from "@material-ui/icons/Add";
import ContactsIcon from "@material-ui/icons/Contacts";
import FolderIcon from "@material-ui/icons/Folder";
import PersonIcon from "@material-ui/icons/Person";
import TrendingUpIcon from "@material-ui/icons/TrendingUp";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import ContactListDialog from "../../components/ContactListDialog";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import { Grid } from "@material-ui/core";
import planilhaExemplo from "../../assets/planilha.xlsx";
import { socketConnection } from "../../services/socket";
import { AuthContext } from "../../context/Auth/AuthContext";

const reducer = (state, action) => {
  if (action.type === "LOAD_CONTACTLISTS") {
    const contactLists = action.payload;
    const newContactLists = [];

    contactLists.forEach((contactList) => {
      const contactListIndex = state.findIndex((u) => u.id === contactList.id);
      if (contactListIndex !== -1) {
        state[contactListIndex] = contactList;
      } else {
        newContactLists.push(contactList);
      }
    });

    return [...state, ...newContactLists];
  }

  if (action.type === "UPDATE_CONTACTLIST") {
    const contactList = action.payload;
    const contactListIndex = state.findIndex((u) => u.id === contactList.id);

    if (contactListIndex !== -1) {
      state[contactListIndex] = contactList;
      return [...state];
    } else {
      return [contactList, ...state];
    }
  }

  if (action.type === "DELETE_CONTACTLIST") {
    const contactListId = action.payload;

    const contactListIndex = state.findIndex((u) => u.id === contactListId);
    if (contactListIndex !== -1) {
      state.splice(contactListIndex, 1);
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
    fontWeight: 700,
    fontSize: "16px",
    color: "#1a1a1a",
    marginBottom: "20px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  filtersGroup: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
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
  contactsCard: {
    "& $cardIcon": {
      background: "rgba(34, 197, 94, 0.1)",
    },
  },
  averageCard: {
    "& $cardIcon": {
      background: "rgba(251, 191, 36, 0.1)",
    },
  },
  tableCard: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  contactListsTable: {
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
  contactListName: {
    fontWeight: 500,
    color: "#323130",
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  contactsCount: {
    display: "inline-block",
    padding: "5px 14px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 600,
    background: "rgba(13, 57, 153, 0.1)",
    color: "#0D3999",
    border: "1px solid rgba(13, 57, 153, 0.3)",
  },
  actionButtons: {
    display: "flex",
    gap: "8px",
    justifyContent: "center",
  },
  downloadIcon: {
    color: "#f59e0b",
    backgroundColor: "rgba(251, 191, 36, 0.1)",
    borderRadius: "4px",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "rgba(251, 191, 36, 0.2)",
      transform: "scale(1.1)",
    },
  },
  viewIcon: {
    color: "#16a34a",
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    borderRadius: "4px",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "rgba(34, 197, 94, 0.2)",
      transform: "scale(1.1)",
    },
  },
  editIcon: {
    color: "#a855f7",
    backgroundColor: "rgba(168, 85, 247, 0.1)",
    borderRadius: "4px",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "rgba(168, 85, 247, 0.2)",
      transform: "scale(1.1)",
    },
  },
  deleteIcon: {
    color: "#dc2626",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: "4px",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "rgba(239, 68, 68, 0.2)",
      transform: "scale(1.1)",
    },
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "200px",
  },
}));
const ContactLists = () => {
  const classes = useStyles();
  const history = useHistory();
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedContactList, setSelectedContactList] = useState(null);
  const [deletingContactList, setDeletingContactList] = useState(null);
  const [contactListModalOpen, setContactListModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [contactLists, dispatch] = useReducer(reducer, []);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchContactLists = async () => {
        try {
          const { data } = await api.get("/contact-lists/", {
            params: { searchParam, pageNumber },
          });
          dispatch({ type: "LOAD_CONTACTLISTS", payload: data.records });
          setHasMore(data.hasMore);
          setLoading(false);
        } catch (err) {
          toastError(err);
        }
      };
      fetchContactLists();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

  useEffect(() => {
    const companyId = user.companyId;
    const socket = socketConnection({ companyId, userId: user.id });

    socket.on(`company-${companyId}-ContactList`, (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_CONTACTLIST", payload: data.record });
      }
      if (data.action === "delete") {
        dispatch({ type: "DELETE_CONTACTLIST", payload: +data.id });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleOpenContactListModal = () => {
    setSelectedContactList(null);
    setContactListModalOpen(true);
  };

  const handleCloseContactListModal = () => {
    setSelectedContactList(null);
    setContactListModalOpen(false);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditContactList = (contactList) => {
    setSelectedContactList(contactList);
    setContactListModalOpen(true);
  };

  const handleDeleteContactList = async (contactListId) => {
    try {
      await api.delete(`/contact-lists/${contactListId}`);
      toast.success(i18n.t("contactLists.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingContactList(null);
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

  const goToContacts = (id) => {
    history.push(`/contact-lists/${id}/contacts`);
  };

  const getContactListStats = () => {
    const totalLists = contactLists.length;
    const totalContacts = contactLists.reduce((acc, list) => acc + (list.contactsCount || 0), 0);
    const averageContacts = totalLists > 0 ? Math.round(totalContacts / totalLists) : 0;
    return { totalLists, totalContacts, averageContacts };
  };

  const stats = getContactListStats();

  const getIconSVG = (iconType, color, size = "22") => {
    const icons = {
      folder: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M22 19C22 19.5304 21.7893 20.0391 21.4142 20.4142C21.0391 20.7893 20.5304 21 20 21H4C3.46957 21 2.96086 20.7893 2.58579 20.4142C2.21071 20.0391 2 19.5304 2 19V5C2 4.46957 2.21071 3.96086 2.58579 3.58579C2.96086 3.21071 3.46957 3 4 3H9L11 6H20C20.5304 6 21.0391 6.21071 21.4142 6.58579C21.7893 6.96086 22 7.46957 22 8V19Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      contacts: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="9" cy="7" r="4" stroke={color} strokeWidth="2" />
          <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      person: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="7" r="4" stroke={color} strokeWidth="2" />
        </svg>
      ),
    };
    return icons[iconType] || icons.folder;
  };

  const SimpleCard = ({ icon, title, value, cardClass, iconColor, backgroundIcon }) => (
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
      <div className={classes.cardValue}>{value}</div>
    </div>
  );

  return (
    <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>
              Listas de Contatos
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Organize e gerencie suas listas de contatos para campanhas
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
            deletingContactList &&
            `${i18n.t("contactLists.confirmationModal.deleteTitle")} ${deletingContactList.name}?`
          }
          open={confirmModalOpen}
          onClose={setConfirmModalOpen}
          onConfirm={() => handleDeleteContactList(deletingContactList.id)}
        >
          {i18n.t("contactLists.confirmationModal.deleteMessage")}
        </ConfirmationModal>
        
        <ContactListDialog
          open={contactListModalOpen}
          onClose={handleCloseContactListModal}
          aria-labelledby="form-dialog-title"
          contactListId={selectedContactList && selectedContactList.id}
        />

        <Paper className={classes.filtersSection} elevation={0}>
          <Typography className={classes.filtersTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" stroke="#0D3999" strokeWidth="2" fill="none" />
            </svg>
            Buscar e Gerenciar Listas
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
              onClick={handleOpenContactListModal}
              disableElevation
            >
              <AddIcon />
              {i18n.t("contactLists.buttons.add")}
            </Button>
          </div>
        </Paper>

        <Box className={classes.metricsSection}>
          <Typography className={classes.sectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
              <rect x="3" y="3" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
              <rect x="14" y="3" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
              <rect x="3" y="14" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
              <rect x="14" y="14" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
            </svg>
            Indicadores Principais
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <SimpleCard 
                icon="folder" 
                backgroundIcon="folder" 
                title="Total de Listas" 
                value={stats.totalLists} 
                cardClass={classes.totalCard} 
                iconColor="#0D3999" 
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <SimpleCard 
                icon="contacts" 
                backgroundIcon="contacts" 
                title="Total de Contatos" 
                value={stats.totalContacts} 
                cardClass={classes.contactsCard} 
                iconColor="#16a34a" 
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <SimpleCard 
                icon="person" 
                backgroundIcon="person" 
                title="Média por Lista" 
                value={stats.averageContacts} 
                cardClass={classes.averageCard} 
                iconColor="#f59e0b" 
              />
            </Grid>
          </Grid>
        </Box>

        <Paper className={classes.tableCard} elevation={0}>
          <TableContainer style={{ maxHeight: 600, overflowY: "auto" }} onScroll={handleScroll}>
            <Table stickyHeader className={classes.contactListsTable}>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <ListIcon style={{ marginRight: 8, color: "#666666", fontSize: 18 }} />
                      {i18n.t("contactLists.table.name")}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <ContactsIcon style={{ marginRight: 8, color: "#666666", fontSize: 18 }} />
                      {i18n.t("contactLists.table.contacts")}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    {i18n.t("contactLists.table.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {contactLists.map((contactList) => (
                  <TableRow key={contactList.id} hover>
                    <TableCell>
                      <Typography className={classes.contactListName}>
                        <FolderIcon style={{ fontSize: 18, color: "#666666" }} />
                        {contactList.name}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <span className={classes.contactsCount}>
                        {contactList.contactsCount || 0} contatos
                      </span>
                    </TableCell>
                    <TableCell align="center">
                      <div className={classes.actionButtons}>
                        <a href={planilhaExemplo} download="planilha.xlsx">
                          <IconButton 
                            size="small" 
                            title="Baixar Planilha Exemplo"
                            className={classes.downloadIcon}
                          >
                            <DownloadIcon fontSize="small" />
                          </IconButton>
                        </a>

                        <IconButton
                          size="small"
                          onClick={() => goToContacts(contactList.id)}
                          className={classes.viewIcon}
                          title="Ver Contatos"
                        >
                          <PeopleIcon fontSize="small" />
                        </IconButton>

                        <IconButton
                          size="small"
                          onClick={() => handleEditContactList(contactList)}
                          className={classes.editIcon}
                          title="Editar Lista"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>

                        <IconButton
                          size="small"
                          onClick={(e) => {
                            setConfirmModalOpen(true);
                            setDeletingContactList(contactList);
                          }}
                          className={classes.deleteIcon}
                          title="Deletar Lista"
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {loading && <TableRowSkeleton columns={3} />}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </main>
    </div>
  );
};

export default ContactLists;