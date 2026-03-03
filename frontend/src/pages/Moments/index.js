import React, { useState, useEffect, useContext } from "react";
import { makeStyles } from "@material-ui/core/styles";
import Container from "@material-ui/core/Container";
import Typography from "@material-ui/core/Typography";
import Box from "@material-ui/core/Box";
import Paper from "@material-ui/core/Paper";
import CircularProgress from "@material-ui/core/CircularProgress";
import Alert from "@material-ui/lab/Alert";
import Chip from "@material-ui/core/Chip";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import MenuItem from "@material-ui/core/MenuItem";
import Checkbox from "@material-ui/core/Checkbox";
import ListItemText from "@material-ui/core/ListItemText";
import Input from "@material-ui/core/Input";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";

import AccessTimeIcon from '@material-ui/icons/AccessTime';
import TrendingUpIcon from '@material-ui/icons/TrendingUp';
import ErrorOutlineIcon from '@material-ui/icons/ErrorOutline';
import PersonIcon from '@material-ui/icons/Person';

import MomentsUser from "../../components/MomentsUser";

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
  filterTitle: {
    fontWeight: 600,
    fontSize: "14px",
    color: "#666666",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "16px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    display: "flex",
    alignItems: "center",
    gap: "8px",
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
    "& .MuiInput-underline:before": {
      borderBottomColor: "#e0e0e0",
      borderBottomWidth: "2px",
    },
    "& .MuiInput-underline:hover:not(.Mui-disabled):before": {
      borderBottomColor: "#0D3999",
    },
    "& .MuiInput-underline:after": {
      borderBottomColor: "#0D3999",
      borderBottomWidth: "2px",
    },
  },
  selectInput: {
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSize: "14px",
    padding: "12px 0",
    color: "#333333",
  },
  chipContainer: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    marginTop: "20px",
  },
  chip: {
    backgroundColor: "#0D3999",
    color: "#ffffff",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSize: "13px",
    fontWeight: 600,
    borderRadius: "8px",
    padding: "6px 12px",
    height: "32px",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "#0A2C7A",
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
    },
    "& .MuiChip-deleteIcon": {
      color: "rgba(255, 255, 255, 0.7)",
      fontSize: "18px",
      "&:hover": {
        color: "#ffffff",
      },
    },
    "& .MuiChip-icon": {
      color: "#ffffff",
      marginLeft: "8px",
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
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  momentsContainer: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    position: "relative",
    overflow: "hidden",
  },
  momentsContent: {
    position: "relative",
    zIndex: 1,
  },
  contactsHeader: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "24px",
    padding: "0",
    width: "100%",
    [theme.breakpoints.down('lg')]: {
      gridTemplateColumns: "repeat(2, 1fr)",
    },
    [theme.breakpoints.down('sm')]: {
      gridTemplateColumns: "1fr",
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
  loadingText: {
    fontSize: "14px",
    color: "#666666",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  errorContainer: {
    padding: "16px",
  },
}));

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("❌ Erro no MomentsUser:", error, errorInfo);
    this.setState({ error: error });
  }

  render() {
    if (this.state.hasError) {
      return (
        <Alert severity="error" icon={<ErrorOutlineIcon />}>
          <Typography variant="h6" gutterBottom>
            Erro ao carregar atividades
          </Typography>
          <Typography variant="body2" style={{ marginBottom: 8 }}>
            {this.state.error && this.state.error.toString()}
          </Typography>
          <Typography variant="caption" color="textSecondary">
            Verifique se há dados disponíveis ou tente recarregar a página.
          </Typography>
        </Alert>
      );
    }

    return this.props.children;
  }
}

const ChatMoments = () => {
  const classes = useStyles();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const { socket, user } = useContext(AuthContext);
  const companyId = user.companyId;

  useEffect(() => {
    console.log("✅ ChatMoments montado");
    
    const fetchData = async () => {
      try {
        const { data } = await api.get("/usersMoments");
        setTickets(data);
        
        const users = data.reduce((acc, ticket) => {
          if (ticket.user && !acc.find(u => u.id === ticket.user.id)) {
            acc.push({
              id: ticket.user.id,
              name: ticket.user.name
            });
          }
          return acc;
        }, []);
        
        setAvailableUsers(users);
        setIsLoading(false);
      } catch (error) {
        console.error("Erro ao buscar dados:", error);
        toastError(error);
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const onAppMessage = (data) => {
      if (data.action === "create" || data.action === "update" || data.action === "delete") {
        fetchTickets();
      }
    };

    socket.on(`company-${companyId}-ticket`, onAppMessage);
    socket.on(`company-${companyId}-appMessage`, onAppMessage);

    return () => {
      socket.off(`company-${companyId}-ticket`, onAppMessage);
      socket.off(`company-${companyId}-appMessage`, onAppMessage);
    };
  }, [socket, companyId]);

  const fetchTickets = async () => {
    try {
      const { data } = await api.get("/usersMoments");
      setTickets(data);
      
      const users = data.reduce((acc, ticket) => {
        if (ticket.user && !acc.find(u => u.id === ticket.user.id)) {
          acc.push({
            id: ticket.user.id,
            name: ticket.user.name
          });
        }
        return acc;
      }, []);
      
      setAvailableUsers(users);
    } catch (err) {
      toastError(err);
    }
  };

  const handleUserChange = (event) => {
    const value = event.target.value;
    setSelectedUsers(typeof value === 'string' ? value.split(',') : value);
  };

  const handleDeleteChip = (userToDelete) => {
    setSelectedUsers((users) => users.filter((user) => user !== userToDelete));
  };

  const ITEM_HEIGHT = 48;
  const ITEM_PADDING_TOP = 8;
  const MenuProps = {
    PaperProps: {
      style: {
        maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
        width: 300,
      },
    },
    getContentAnchorEl: null,
    anchorOrigin: {
      vertical: "bottom",
      horizontal: "left",
    },
  };

  return (
    <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>
              Tempo Real
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Acompanhe atividades e interações em tempo real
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
          <div className={classes.filterTitle}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
              <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Filtrar por Usuários
          </div>
          
          <FormControl className={classes.formControl}>
            <Select
              multiple
              displayEmpty
              value={selectedUsers}
              onChange={handleUserChange}
              input={<Input className={classes.selectInput} />}
              renderValue={(selected) => {
                if (selected.length === 0) {
                  return <span style={{ color: "#999999" }}>Selecione um ou mais usuários</span>;
                }
                return `${selected.length} usuário(s) selecionado(s)`;
              }}
              MenuProps={MenuProps}
            >
              <MenuItem disabled value="">
                <em>Selecione os usuários</em>
              </MenuItem>
              {availableUsers.map((user) => (
                <MenuItem key={user.id} value={user.name}>
                  <Checkbox 
                    checked={selectedUsers.indexOf(user.name) > -1}
                    style={{ color: selectedUsers.indexOf(user.name) > -1 ? "#0D3999" : undefined }}
                  />
                  <ListItemText 
                    primary={user.name}
                    primaryTypographyProps={{
                      style: {
                        fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                        fontSize: "14px",
                        color: "#333333",
                      }
                    }}
                  />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {selectedUsers.length > 0 && (
            <div className={classes.chipContainer}>
              {selectedUsers.map((user) => (
                <Chip
                  key={user}
                  icon={<PersonIcon />}
                  label={user}
                  onDelete={() => handleDeleteChip(user)}
                  className={classes.chip}
                />
              ))}
            </div>
          )}
        </div>

        {/* Seção de Atividades */}
        <Box className={classes.metricsSection}>
          <div className={classes.sectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M9 19V6L16 12L9 19Z" fill="#0D3999" />
              <rect x="5" y="6" width="2" height="13" fill="#0D3999" />
            </svg>
            Atividades dos Usuários
            {selectedUsers.length > 0 && (
              <span style={{ 
                fontSize: "14px", 
                fontWeight: 400, 
                color: "#666666",
                marginLeft: "8px"
              }}>
                ({selectedUsers.length} filtrado{selectedUsers.length !== 1 ? 's' : ''})
              </span>
            )}
          </div>

          <Paper className={classes.momentsContainer} elevation={0}>
            <div className={classes.momentsContent}>
              
              {isLoading ? (
                <div className={classes.loadingContainer}>
                  <CircularProgress style={{ color: "#0D3999" }} />
                  <Typography className={classes.loadingText}>
                    Carregando atividades...
                  </Typography>
                </div>
              ) : (
                <div className={classes.contactsHeader}>
                  <ErrorBoundary>
                    <MomentsUser selectedUsers={selectedUsers} tickets={tickets} />
                  </ErrorBoundary>
                </div>
              )}
              
            </div>
          </Paper>
        </Box>

      </main>
    </div>
  );
};

export default ChatMoments;