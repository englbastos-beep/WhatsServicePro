import React, {
  useState,
  useEffect,
  useReducer,
  useContext,
  useRef,
} from "react";
import { toast } from "react-toastify";
import { useHistory } from "react-router-dom";

import { makeStyles, useTheme } from "@material-ui/core/styles";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import Paper from "@material-ui/core/Paper";
import Button from "@material-ui/core/Button";
import Avatar from "@material-ui/core/Avatar";
import { Facebook, Instagram, WhatsApp } from "@material-ui/icons";
import SearchIcon from "@material-ui/icons/Search";
import PersonAddIcon from "@material-ui/icons/PersonAdd";
import ImportExportIcon from "@material-ui/icons/ImportExport";

import TextField from "@material-ui/core/TextField";
import InputAdornment from "@material-ui/core/InputAdornment";
import Checkbox from "@material-ui/core/Checkbox";
import IconButton from "@material-ui/core/IconButton";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";
import CheckCircleIcon from "@material-ui/icons/CheckCircle";
import CancelIcon from "@material-ui/icons/Cancel";
import BlockIcon from "@material-ui/icons/Block";

import Tabs from "@material-ui/core/Tabs";
import Tab from "@material-ui/core/Tab";
import Grid from "@material-ui/core/Grid";
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import Typography from "@material-ui/core/Typography";
import Box from "@material-ui/core/Box";
import TableContainer from "@material-ui/core/TableContainer";

import api from "../../services/api";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import ContactModal from "../../components/ContactModal";
import ConfirmationModal from "../../components/ConfirmationModal";

import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";

import { AuthContext } from "../../context/Auth/AuthContext";
import { Can } from "../../components/Can";
import NewTicketModal from "../../components/NewTicketModal";
import { TagsFilter } from "../../components/TagsFilter";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import formatSerializedId from "../../utils/formatSerializedId";
import { v4 as uuidv4 } from "uuid";

import { ArrowDropDown, Backup, ContactPhone } from "@material-ui/icons";
import { Menu, MenuItem } from "@material-ui/core";

import ContactImportWpModal from "../../components/ContactImportWpModal";
import useCompanySettings from "../../hooks/useSettings/companySettings";
import { TicketsContext } from "../../context/Tickets/TicketsContext";

import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
} from "react-simple-maps";

// ================= GEO / DDD CONFIG DO MAPA =================

const geoUrl =
  "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson";

const markers = [
  { markerOffset: -30, name: "Aracaju", coordinates: [-37.0717, -10.9472] },
  { markerOffset: 15, name: "Belém", coordinates: [-48.4878, -1.4558] },
  { markerOffset: 15, name: "Belo Horizonte", coordinates: [-43.9378, -19.8157] },
  { markerOffset: 15, name: "Boa Vista", coordinates: [-60.6739, 2.8195] },
  { markerOffset: 15, name: "Brasília", coordinates: [-47.8825, -15.7942] },
  { markerOffset: 15, name: "Campo Grande", coordinates: [-54.6464, -20.4428] },
  { markerOffset: 15, name: "Cuiabá", coordinates: [-56.0969, -15.6011] },
  { markerOffset: 15, name: "Curitiba", coordinates: [-49.2736, -25.4296] },
  { markerOffset: 15, name: "Florianópolis", coordinates: [-48.5492, -27.5969] },
  { markerOffset: 15, name: "Fortaleza", coordinates: [-38.5267, -3.71839] },
  { markerOffset: 15, name: "Goiânia", coordinates: [-49.2736, -16.6869] },
  { markerOffset: 15, name: "João Pessoa", coordinates: [-34.8631, -7.1195] },
  { markerOffset: 15, name: "Macapá", coordinates: [-51.0667, 0.0333] },
  { markerOffset: 15, name: "Maceió", coordinates: [-35.7353, -9.6658] },
  { markerOffset: 15, name: "Manaus", coordinates: [-60.025, -3.10194] },
  { markerOffset: 15, name: "Natal", coordinates: [-35.2094, -5.795] },
  { markerOffset: 15, name: "Palmas", coordinates: [-48.3347, -10.1844] },
  { markerOffset: 15, name: "Porto Alegre", coordinates: [-51.23, -30.0331] },
  { markerOffset: 15, name: "Porto Velho", coordinates: [-63.9039, -8.7619] },
  { markerOffset: 15, name: "Recife", coordinates: [-34.8811, -8.05389] },
  { markerOffset: 15, name: "Rio Branco", coordinates: [-67.8099, -9.9747] },
  { markerOffset: 15, name: "Rio de Janeiro", coordinates: [-43.1729, -22.9068] },
  { markerOffset: 15, name: "Salvador", coordinates: [-38.4813, -12.9716] },
  { markerOffset: 15, name: "São Luís", coordinates: [-44.3028, -2.5283] },
  { markerOffset: 15, name: "São Paulo", coordinates: [-46.6333, -23.5505] },
  { markerOffset: 15, name: "Teresina", coordinates: [-42.8039, -5.0892] },
  { markerOffset: 15, name: "Vitória", coordinates: [-40.3378, -20.3194] },
];

const dddList = {
  "11": "São Paulo",
  "12": "São Paulo",
  "13": "São Paulo",
  "14": "São Paulo",
  "15": "São Paulo",
  "16": "São Paulo",
  "17": "São Paulo",
  "18": "São Paulo",
  "19": "São Paulo",
  "21": "Rio de Janeiro",
  "22": "Rio de Janeiro",
  "24": "Rio de Janeiro",
  "27": "Espírito Santo",
  "28": "Espírito Santo",
  "31": "Minas Gerais",
  "32": "Minas Gerais",
  "33": "Minas Gerais",
  "34": "Minas Gerais",
  "35": "Minas Gerais",
  "37": "Minas Gerais",
  "38": "Minas Gerais",
  "41": "Paraná",
  "42": "Paraná",
  "43": "Paraná",
  "44": "Paraná",
  "45": "Paraná",
  "46": "Paraná",
  "47": "Santa Catarina",
  "48": "Santa Catarina",
  "49": "Santa Catarina",
  "51": "Rio Grande do Sul",
  "53": "Rio Grande do Sul",
  "54": "Rio Grande do Sul",
  "55": "Rio Grande do Sul",
  "61": "Distrito Federal/Goiás",
  "62": "Goiás",
  "63": "Tocantins",
  "64": "Goiás",
  "65": "Mato Grosso",
  "66": "Mato Grosso",
  "67": "Mato Grosso do Sul",
  "68": "Acre",
  "69": "Rondônia",
  "71": "Bahia",
  "73": "Bahia",
  "74": "Bahia",
  "75": "Bahia",
  "77": "Bahia",
  "79": "Sergipe",
  "81": "Pernambuco",
  "82": "Alagoas",
  "83": "Paraíba",
  "84": "Rio Grande do Norte",
  "85": "Ceará",
  "86": "Piauí",
  "87": "Pernambuco",
  "88": "Ceará",
  "89": "Piauí",
  "91": "Pará",
  "92": "Amazonas",
  "93": "Pará",
  "94": "Pará",
  "95": "Roraima",
  "96": "Amapá",
  "97": "Amazonas",
  "98": "Maranhão",
  "99": "Maranhão",
};

// ================= REDUCER =================

const reducer = (state, action) => {
  if (action.type === "LOAD_CONTACTS") {
    const contacts = action.payload;
    const newContacts = [];

    contacts.forEach((contact) => {
      const contactIndex = state.findIndex((c) => c.id === contact.id);
      if (contactIndex !== -1) {
        state[contactIndex] = contact;
      } else {
        newContacts.push(contact);
      }
    });

    return [...state, ...newContacts];
  }

  if (action.type === "UPDATE_CONTACTS") {
    const contact = action.payload;
    const contactIndex = state.findIndex((c) => c.id === contact.id);

    if (contactIndex !== -1) {
      state[contactIndex] = contact;
      return [...state];
    } else {
      return [contact, ...state];
    }
  }

  if (action.type === "DELETE_CONTACT") {
    const contactId = action.payload;

    const contactIndex = state.findIndex((c) => c.id === contactId);
    if (contactIndex !== -1) {
      state.splice(contactIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

// CONTINUE NA PARTE 2...
// ================= ESTILOS (useStyles) =================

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
    fontSize: "16px",
    fontWeight: 700,
    color: "#1a1a1a",
    marginBottom: "20px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    display: "flex",
    alignItems: "center",
  },
  filtersGroup: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap",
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
  importButton: {
    padding: "14px 32px",
    background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.3s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 4px 12px rgba(139, 92, 246, 0.3)",
    height: "42px",
    textTransform: "none",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 20px rgba(139, 92, 246, 0.4)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  deleteButton: {
    padding: "14px 32px",
    background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.3s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)",
    height: "42px",
    textTransform: "none",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 20px rgba(239, 68, 68, 0.4)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
    "&:disabled": {
      background: "#cccccc",
      color: "#666666",
      cursor: "not-allowed",
      transform: "none",
      boxShadow: "none",
    },
  },
  addButton: {
    padding: "14px 32px",
    background: "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.3s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 4px 12px rgba(34, 197, 94, 0.3)",
    height: "42px",
    textTransform: "none",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 20px rgba(34, 197, 94, 0.4)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  statsContainer: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "20px 24px",
    marginBottom: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    transition: "all 0.3s ease",
    "&:hover": {
      boxShadow: "0 6px 20px rgba(0, 0, 0, 0.12)",
      transform: "translateY(-2px)",
    },
  },
  statsText: {
    color: "#666666",
    fontWeight: 600,
    fontSize: "16px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  contactCount: {
    color: "#0D3999",
    fontWeight: 700,
    fontSize: "24px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  mainPaper: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    marginBottom: "24px",
  },
  contactsTable: {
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
  avatarCell: {
    "& .MuiAvatar-root": {
      width: "40px",
      height: "40px",
      border: "2px solid #e0e0e0",
    },
  },
  contactName: {
    fontWeight: 600,
    color: "#1a1a1a",
    fontSize: "14px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  contactNumber: {
    fontFamily: "'Ubuntu', 'Consolas', 'Courier New', monospace",
    backgroundColor: "#f5f5f5",
    padding: "6px 12px",
    borderRadius: "6px",
    fontSize: "13px",
    color: "#333333",
    fontWeight: 500,
    display: "inline-block",
  },
  contactEmail: {
    color: "#0D3999",
    fontSize: "13px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontWeight: 500,
  },
  statusActive: {
    color: "#22c55e",
    fontSize: "20px",
  },
  statusInactive: {
    color: "#ef4444",
    fontSize: "20px",
  },
  actionButtons: {
    display: "flex",
    gap: "8px",
    justifyContent: "center",
    alignItems: "center",
  },
  channelIcon: {
    padding: "8px",
    borderRadius: "8px",
    transition: "all 0.3s ease",
    color: "white",
    fontSize: "18px",
    "&:hover": {
      transform: "translateY(-2px) scale(1.05)",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
    },
  },
  whatsappIcon: {
    backgroundColor: "#25d366",
    "&:hover": {
      backgroundColor: "#1ea952",
    },
  },
  instagramIcon: {
    backgroundColor: "#e1306c",
    "&:hover": {
      backgroundColor: "#c13584",
    },
  },
  facebookIcon: {
    backgroundColor: "#1877f2",
    "&:hover": {
      backgroundColor: "#1464d3",
    },
  },
  editIcon: {
    color: "#0D3999",
    backgroundColor: "rgba(13, 57, 153, 0.1)",
    padding: "8px",
    borderRadius: "8px",
    transition: "all 0.3s ease",
    "&:hover": {
      backgroundColor: "rgba(13, 57, 153, 0.2)",
      transform: "translateY(-2px) scale(1.05)",
    },
  },
  blockIcon: {
    color: "#f59e0b",
    backgroundColor: "rgba(245, 158, 11, 0.1)",
    padding: "8px",
    borderRadius: "8px",
    transition: "all 0.3s ease",
    "&:hover": {
      backgroundColor: "rgba(245, 158, 11, 0.2)",
      transform: "translateY(-2px) scale(1.05)",
    },
  },
  deleteIcon: {
    color: "#ef4444",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    padding: "8px",
    borderRadius: "8px",
    transition: "all 0.3s ease",
    "&:hover": {
      backgroundColor: "rgba(239, 68, 68, 0.2)",
      transform: "translateY(-2px) scale(1.05)",
    },
  },
  activateIcon: {
    color: "#22c55e",
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    padding: "8px",
    borderRadius: "8px",
    transition: "all 0.3s ease",
    "&:hover": {
      backgroundColor: "rgba(34, 197, 94, 0.2)",
      transform: "translateY(-2px) scale(1.05)",
    },
  },
  // ESTILOS PARA A ABA MAPA
  mapContainer: {
    padding: "32px",
  },
  mapHeader: {
    background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
    borderRadius: "12px",
    padding: "28px 32px",
    marginBottom: "32px",
    boxShadow: "0 4px 16px rgba(13, 57, 153, 0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  mapHeaderContent: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  mapHeaderIcon: {
    width: "56px",
    height: "56px",
    background: "rgba(255, 255, 255, 0.15)",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backdropFilter: "blur(10px)",
  },
  mapHeaderText: {
    color: "#ffffff",
  },
  mapTitle: {
    fontSize: "24px",
    fontWeight: 700,
    marginBottom: "4px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  mapSubtitle: {
    fontSize: "14px",
    opacity: 0.9,
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  mapStats: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(255, 255, 255, 0.15)",
    padding: "12px 24px",
    borderRadius: "8px",
    backdropFilter: "blur(10px)",
  },
  mapStatsNumber: {
    fontSize: "32px",
    fontWeight: 700,
    color: "#ffffff",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  mapStatsLabel: {
    fontSize: "13px",
    color: "#ffffff",
    opacity: 0.9,
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  legendSection: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    marginBottom: "32px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
  },
  legendHeader: {
    display: "flex",
    alignItems: "center",
    marginBottom: "20px",
    paddingBottom: "16px",
    borderBottom: "2px solid #f0f0f0",
  },
  legendTitle: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#1a1a1a",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  legendGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: "12px",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    padding: "12px 16px",
    background: "#f8f9fa",
    borderRadius: "8px",
    transition: "all 0.2s ease",
    border: "1px solid #e9ecef",
    "&:hover": {
      background: "#e9ecef",
      transform: "translateY(-2px)",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
    },
  },
  legendColor: {
    width: "12px",
    height: "12px",
    borderRadius: "50%",
    marginRight: "12px",
    backgroundColor: "#0D3999",
    boxShadow: "0 2px 4px rgba(13, 57, 153, 0.3)",
  },
  legendText: {
    fontSize: "14px",
    color: "#333333",
    fontWeight: 500,
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    flex: 1,
  },
  legendCount: {
    fontSize: "14px",
    fontWeight: 700,
    color: "#0D3999",
    marginLeft: "8px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  mapViewContainer: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "32px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
    position: "relative",
    overflow: "hidden",
  },
  mapWrapper: {
    position: "relative",
    borderRadius: "8px",
    overflow: "hidden",
    background: "#f8f9fa",
  },
  tabsContainer: {
    background: "#ffffff",
    borderRadius: "12px 12px 0 0",
    marginBottom: "-1px",
    "& .MuiTabs-indicator": {
      backgroundColor: "#0D3999",
      height: "3px",
    },
    "& .MuiTab-root": {
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      fontSize: "14px",
      fontWeight: 600,
      textTransform: "none",
      color: "#666666",
      "&.Mui-selected": {
        color: "#0D3999",
      },
    },
  },
}));

// CONTINUE NA PARTE 3...
// ================= COMPONENTE PRINCIPAL =================

const Contacts = () => {
  const classes = useStyles();
  const history = useHistory();
  const theme = useTheme();

  const { user, socket } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [searchParam, setSearchParam] = useState("");
  const [contacts, dispatch] = useReducer(reducer, []);
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);

  const [importContactModalOpen, setImportContactModalOpen] = useState(false);
  const [deletingContact, setDeletingContact] = useState(null);
  const [ImportContacts, setImportContacts] = useState(null);

  const [blockingContact, setBlockingContact] = useState(null);
  const [unBlockingContact, setUnBlockingContact] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [exportContact, setExportContact] = useState(false);
  const [confirmChatsOpen, setConfirmChatsOpen] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [newTicketModalOpen, setNewTicketModalOpen] = useState(false);
  const [contactTicket, setContactTicket] = useState({});
  const fileUploadRef = useRef(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const { setCurrentTicket } = useContext(TicketsContext);

  const [importWhatsappId, setImportWhatsappId] = useState();
  
  // NOVO ESTADO PARA CONTROLAR O TIPO DE MODAL DE IMPORTAÇÃO
  const [importModalType, setImportModalType] = useState(null); // 'phone' ou 'excel'

  // SELEÇÃO EM MASSA
  const [selectedContactIds, setSelectedContactIds] = useState([]);
  const [isSelectAllChecked, setIsSelectAllChecked] = useState(false);
  const [confirmDeleteManyOpen, setConfirmDeleteManyOpen] = useState(false);

  const { getAll: getAllSettings } = useCompanySettings();
  const [hideNum, setHideNum] = useState(false);
  const [enableLGPD, setEnableLGPD] = useState(false);

  // CONTROLE DE ABAS (CONTATOS / MAPA)
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  useEffect(() => {
    async function fetchData() {
      const settingList = await getAllSettings(user.companyId);
      for (const [key, value] of Object.entries(settingList)) {
        if (key === "enableLGPD") setEnableLGPD(value === "enabled");
        if (key === "lgpdHideNumber") setHideNum(value === "enabled");
      }
    }
    fetchData();
  }, []);

  const handleImportExcel = async () => {
    try {
      const formData = new FormData();
      formData.append("file", fileUploadRef.current.files[0]);
      await api.request({
        url: `/contacts/upload`,
        method: "POST",
        data: formData,
      });
      history.go(0);
    } catch (err) {
      toastError(err);
    }
  };

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
    setSelectedContactIds([]);
    setIsSelectAllChecked(false);
  }, [searchParam, selectedTags]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchContacts = async () => {
        try {
          const { data } = await api.get("/contacts/", {
            params: {
              searchParam,
              pageNumber,
              contactTag: JSON.stringify(selectedTags),
            },
          });
          dispatch({ type: "LOAD_CONTACTS", payload: data.contacts });
          setHasMore(data.hasMore);
          setLoading(false);

          const allCurrentContactIds = data.contacts.map((c) => c.id);
          const newSelected = selectedContactIds.filter((id) =>
            allCurrentContactIds.includes(id)
          );
          setSelectedContactIds(newSelected);
          setIsSelectAllChecked(
            newSelected.length === allCurrentContactIds.length &&
              allCurrentContactIds.length > 0
          );
        } catch (err) {
          toastError(err);
        }
      };
      fetchContacts();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber, selectedTags]);

  useEffect(() => {
    const companyId = user.companyId;
    const onContactEvent = (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_CONTACTS", payload: data.contact });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_CONTACT", payload: +data.contactId });
        setSelectedContactIds((prevSelected) =>
          prevSelected.filter((id) => id !== +data.contactId)
        );
      }
    };
    socket.on(`company-${companyId}-contact`, onContactEvent);

    return () => {
      socket.off(`company-${companyId}-contact`, onContactEvent);
    };
  }, [socket, user.companyId]);

  const handleSelectTicket = (ticket) => {
    const code = uuidv4();
    const { id, uuid } = ticket;
    setCurrentTicket({ id, uuid, code });
  };

  const handleCloseOrOpenTicket = (ticket) => {
    setNewTicketModalOpen(false);
    if (ticket !== undefined && ticket.uuid !== undefined) {
      handleSelectTicket(ticket);
      history.push(`/tickets/${ticket.uuid}`);
    }
  };

  const handleSelectedTags = (selecteds) => {
    const tags = selecteds.map((t) => t.id);
    setSelectedTags(tags);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleOpenContactModal = () => {
    setSelectedContactId(null);
    setContactModalOpen(true);
  };

  const handleCloseContactModal = () => {
    setSelectedContactId(null);
    setContactModalOpen(false);
  };

  const hadleEditContact = (contactId) => {
    setSelectedContactId(contactId);
    setContactModalOpen(true);
  };

  const handleDeleteContact = async (contactId) => {
    try {
      await api.delete(`/contacts/${contactId}`);
      toast.success(i18n.t("contacts.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingContact(null);
  };

  const handleToggleSelectContact = (contactId) => (event) => {
    if (event.target.checked) {
      setSelectedContactIds((prevSelected) => [...prevSelected, contactId]);
    } else {
      setSelectedContactIds((prevSelected) =>
        prevSelected.filter((id) => id !== contactId)
      );
      setIsSelectAllChecked(false);
    }
  };

  const handleSelectAllContacts = (event) => {
    const checked = event.target.checked;
    setIsSelectAllChecked(checked);

    if (checked) {
      const allContactIds = contacts.map((contact) => contact.id);
      setSelectedContactIds(allContactIds);
    } else {
      setSelectedContactIds([]);
    }
  };

  const handleDeleteSelectedContacts = async () => {
    try {
      setLoading(true);
      await api.delete("/contacts/batch-delete", {
        data: { contactIds: selectedContactIds },
      });
      toast.success("Contatos selecionados deletados com sucesso!");
      setSelectedContactIds([]);
      setIsSelectAllChecked(false);
      setConfirmDeleteManyOpen(false);
      dispatch({ type: "RESET" });
      setPageNumber(1);
    } catch (err) {
      toastError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBlockContact = async (contactId) => {
    try {
      await api.put(`/contacts/block/${contactId}`, { active: false });
      dispatch({
        type: "UPDATE_CONTACTS",
        payload: { ...blockingContact, active: false },
      });
      toast.success("Contato bloqueado");
    } catch (err) {
      toastError(err);
    }
    setBlockingContact(null);
  };

  const handleUnBlockContact = async (contactId) => {
    try {
      await api.put(`/contacts/block/${contactId}`, { active: true });
      dispatch({
        type: "UPDATE_CONTACTS",
        payload: { ...unBlockingContact, active: true },
      });
      toast.success("Contato desbloqueado");
    } catch (err) {
      toastError(err);
    }
    setUnBlockingContact(null);
  };

  // ================= FUNÇÕES CORRIGIDAS PARA IMPORTAÇÃO =================

  const onSave = (whatsappId) => {
    console.log("WhatsApp ID selecionado:", whatsappId);
    setImportWhatsappId(whatsappId);
    setConfirmOpen(false);
    
    // Executar a importação automaticamente após selecionar
    setTimeout(() => {
      handleimportContact(whatsappId);
    }, 300);
  };

  const handleimportContact = async (whatsappId = null) => {
    const whatsappToUse = whatsappId || importWhatsappId;
    
    if (!whatsappToUse) {
      toast.error("Por favor, selecione uma conexão do WhatsApp");
      return;
    }

    console.log("Iniciando importação com WhatsApp ID:", whatsappToUse);
    setImportContactModalOpen(false);
    setLoading(true);

    try {
      const response = await api.post("/contacts/import", { 
        whatsappId: whatsappToUse 
      });
      
      console.log("Resposta da importação:", response.data);
      
      toast.success(
        `Importação iniciada! ${response.data?.count || 0} contatos encontrados.`
      );
      
      // Aguardar um pouco e recarregar a página
      setTimeout(() => {
        history.go(0);
      }, 2000);
      
    } catch (err) {
      console.error("Erro ao importar contatos:", err);
      toastError(err);
    } finally {
      setLoading(false);
      setImportContactModalOpen(false);
      setImportContacts(null);
      setImportModalType(null);
    }
  };

  const handleimportChats = async () => {
    try {
      await api.post("/contacts/import/chats");
      history.go(0);
    } catch (err) {
      toastError(err);
    }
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

  const countContactsByState = () => {
    const stateCounts = {};

    contacts.forEach((contact) => {
      const number = contact.number;
      if (number && number.length > 4) {
        const ddd = number.substring(2, 4);
        if (dddList[ddd]) {
          const state = dddList[ddd];
          if (!stateCounts[state]) {
            stateCounts[state] = 0;
          }
          stateCounts[state]++;
        } else {
          if (!stateCounts["Outros"]) {
            stateCounts["Outros"] = 0;
          }
          stateCounts["Outros"]++;
        }
      }
    });

    return stateCounts;
  };

  const stateCounts = countContactsByState();

  // CONTINUE NA PARTE 4...
// ================= RETURN / JSX =================

  return (
    <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <NewTicketModal
        modalOpen={newTicketModalOpen}
        initialContact={contactTicket}
        onClose={(ticket) => {
          handleCloseOrOpenTicket(ticket);
        }}
      />
      <ContactModal
        open={contactModalOpen}
        onClose={handleCloseContactModal}
        aria-labelledby="form-dialog-title"
        contactId={selectedContactId}
      ></ContactModal>

      {/* MODAL DE CONFIRMAÇÃO PRINCIPAL - CORRIGIDO */}
      <ConfirmationModal
        title={
          deletingContact
            ? `${i18n.t("contacts.confirmationModal.deleteTitle")} ${deletingContact.name}?`
            : blockingContact
            ? `Bloquear Contato ${blockingContact.name}?`
            : unBlockingContact
            ? `Desbloquear Contato ${unBlockingContact.name}?`
            : ImportContacts && importModalType === 'phone'
            ? `${i18n.t("contacts.confirmationModal.importTitlte")}`
            : `${i18n.t("contactListItems.confirmationModal.importTitlte")}`
        }
        onSave={ImportContacts && importModalType === 'phone' ? onSave : undefined}
        isCellPhone={ImportContacts && importModalType === 'phone'}
        open={confirmOpen}
        onClose={() => {
          setConfirmOpen(false);
          setImportContacts(null);
          setImportModalType(null);
        }}
        onConfirm={(e) =>
          deletingContact
            ? handleDeleteContact(deletingContact.id)
            : blockingContact
            ? handleBlockContact(blockingContact.id)
            : unBlockingContact
            ? handleUnBlockContact(unBlockingContact.id)
            : !ImportContacts
            ? handleImportExcel()
            : null
        }
      >
        {exportContact
          ? `${i18n.t("contacts.confirmationModal.exportContact")}`
          : deletingContact
          ? `${i18n.t("contacts.confirmationModal.deleteMessage")}`
          : blockingContact
          ? `${i18n.t("contacts.confirmationModal.blockContact")}`
          : unBlockingContact
          ? `${i18n.t("contacts.confirmationModal.unblockContact")}`
          : ImportContacts && importModalType === 'phone'
          ? `Escolha de qual conexão deseja importar os contatos`
          : `${i18n.t("contactListItems.confirmationModal.importMessage")}`}
      </ConfirmationModal>

      <ConfirmationModal
        title={`Tem certeza que deseja deletar ${selectedContactIds.length} contatos selecionados?`}
        open={confirmDeleteManyOpen}
        onClose={() => setConfirmDeleteManyOpen(false)}
        onConfirm={handleDeleteSelectedContacts}
      >
        Essa ação é irreversível.
      </ConfirmationModal>

      <ConfirmationModal
        title={i18n.t("contacts.confirmationModal.importChat")}
        open={confirmChatsOpen}
        onClose={setConfirmChatsOpen}
        onConfirm={(e) => handleimportChats()}
      >
        {i18n.t("contacts.confirmationModal.wantImport")}
      </ConfirmationModal>

      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>Gerenciamento de Contatos</Typography>
            <Typography className={classes.headerSubtitle}>Visualize, edite e gerencie todos os seus contatos em um só lugar</Typography>
          </div>
          <div className={classes.headerDate}>
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).replace(/^\w/, c => c.toUpperCase())}
          </div>
        </div>
      </header>

      {importContactModalOpen && (
        <ContactImportWpModal
          isOpen={importContactModalOpen}
          handleClose={() => setImportContactModalOpen(false)}
          selectedTags={selectedTags}
          hideNum={hideNum}
          userProfile={user.profile}
        />
      )}

      <main className={classes.container} style={{ position: "relative", zIndex: 1 }}>
        <div className={classes.filtersSection}>
          <Typography className={classes.filtersTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
              <path d="M22 3H2L10 12.46V19L14 21V12.46L22 3Z" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Filtros e Pesquisa
          </Typography>
          
          <div className={classes.filtersGroup}>
            <TagsFilter onFiltered={handleSelectedTags} />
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
                ) 
              }}
            />
            
            {/* MENU DE IMPORTAÇÃO - CORRIGIDO */}
            <PopupState variant="popover" popupId="demo-popup-menu">
              {(popupState) => (
                <React.Fragment>
                  <Button 
                    className={classes.importButton} 
                    variant="contained" 
                    {...bindTrigger(popupState)} 
                    startIcon={<ImportExportIcon />}
                    disabled={loading}
                  >
                    {loading ? "Processando..." : "Importar / Exportar"}<ArrowDropDown />
                  </Button>
                  <Menu {...bindMenu(popupState)}>
                    <MenuItem onClick={() => { 
                      setImportModalType('phone');
                      setConfirmOpen(true); 
                      setImportContacts(true); 
                      popupState.close(); 
                    }}>
                      <ContactPhone fontSize="small" style={{ marginRight: 10, color: "#0D3999" }} />
                      {i18n.t("contacts.menu.importYourPhone")}
                    </MenuItem>
                    <MenuItem onClick={() => { 
                      setImportContactModalOpen(true); 
                      popupState.close(); 
                    }}>
                      <Backup fontSize="small" style={{ marginRight: 10, color: "#0D3999" }} />
                      {i18n.t("contacts.menu.importToExcel")}
                    </MenuItem>
                  </Menu>
                </React.Fragment>
              )}
            </PopupState>

            <Button
              className={classes.deleteButton}
              variant="contained"
              onClick={() => setConfirmDeleteManyOpen(true)}
              disabled={selectedContactIds.length === 0 || loading}
            >
              Deletar Selecionados ({selectedContactIds.length})
            </Button>
            
            <Button 
              className={classes.addButton} 
              variant="contained" 
              startIcon={<PersonAddIcon />} 
              onClick={handleOpenContactModal}
            >
              {i18n.t("contacts.buttons.add")}
            </Button>
          </div>
        </div>

        <Box className={classes.statsContainer}>
          <Typography className={classes.statsText}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="9" cy="7" r="4" stroke="#0D3999" strokeWidth="2" />
              <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Total de Contatos: <span className={classes.contactCount}>{contacts.length}</span>
          </Typography>
        </Box>

        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="abas-contatos-mapa"
          className={classes.tabsContainer}
        >
          <Tab label="Contatos" />
          <Tab label="Mapa" />
        </Tabs>

        <Paper className={classes.mainPaper} elevation={0}>
          <input
            style={{ display: "none" }}
            id="upload"
            name="file"
            type="file"
            accept=".xls,.xlsx"
            onChange={() => {
              setImportModalType('excel');
              setConfirmOpen(true);
            }}
            ref={fileUploadRef}
          />

          {/* CONTINUE NA PARTE 5 PARA A TABELA E MAPA... */}
{/* CONTINUAÇÃO DA PARTE 4... */}

          {tabValue === 0 && (
            <>
              <Box display="flex" alignItems="center" mb={2} p={2}>
                <Checkbox
                  checked={isSelectAllChecked}
                  onChange={handleSelectAllContacts}
                  inputProps={{ "aria-label": "Selecionar todos os contatos" }}
                />
                <Typography variant="body2" style={{ fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                  Selecionar todos os contatos
                </Typography>
              </Box>

              <TableContainer style={{ maxHeight: 600, overflowY: "auto" }} onScroll={handleScroll}>
                <Table stickyHeader className={classes.contactsTable}>
                  <TableHead>
                    <TableRow>
                      <TableCell padding="checkbox">
                        <Box display="flex" alignItems="center">
                          <span>Selecionar</span>
                        </Box>
                      </TableCell>
                      <TableCell padding="checkbox">
                        <Box display="flex" alignItems="center">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
                            <rect x="3" y="3" width="18" height="18" rx="2" stroke="#666666" strokeWidth="2" />
                            <circle cx="12" cy="10" r="3" stroke="#666666" strokeWidth="2" />
                            <path d="M7 20C7 17 9 16 12 16C15 16 17 17 17 20" stroke="#666666" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                          <span>Avatar</span>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
                            <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <circle cx="12" cy="7" r="4" stroke="#666666" strokeWidth="2" />
                          </svg>
                          <span>{i18n.t("contacts.table.name")}</span>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Box display="flex" alignItems="center" justifyContent="center">
                          <WhatsApp style={{ marginRight: 8, color: "#666666", fontSize: 18 }} />
                          <span>{i18n.t("contacts.table.whatsapp")}</span>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Box display="flex" alignItems="center" justifyContent="center">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
                            <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M22 6L12 13L2 6" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span>{i18n.t("contacts.table.email")}</span>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Box display="flex" alignItems="center" justifyContent="center">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
                            <circle cx="12" cy="12" r="10" stroke="#666666" strokeWidth="2" />
                            <path d="M9 12L11 14L15 10" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span>Status</span>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Box display="flex" alignItems="center" justifyContent="center">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
                            <circle cx="12" cy="12" r="1" fill="#666666" />
                            <circle cx="12" cy="5" r="1" fill="#666666" />
                            <circle cx="12" cy="19" r="1" fill="#666666" />
                          </svg>
                          <span>{i18n.t("contacts.table.actions")}</span>
                        </Box>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {contacts.map((contact) => (
                      <TableRow key={contact.id} hover>
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={selectedContactIds.includes(contact.id)}
                            onChange={handleToggleSelectContact(contact.id)}
                            inputProps={{
                              "aria-label": `Selecionar contato ${contact.name}`,
                            }}
                          />
                        </TableCell>
                        <TableCell className={classes.avatarCell}>
                          <Avatar src={`${contact?.urlPicture}`} />
                        </TableCell>
                        <TableCell>
                          <Typography className={classes.contactName}>{contact.name}</Typography>
                          {contact?.whatsapp?.name && (
                            <Typography variant="caption" style={{ color: "#666666", display: "block" }}>
                              Conexão: {contact?.whatsapp?.name}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="center">
                          <Typography className={classes.contactNumber}>
                            {enableLGPD && hideNum && user.profile === "user"
                              ? contact.isGroup
                                ? contact.number
                                : formatSerializedId(contact?.number) === null
                                ? contact.number.slice(0, -6) +
                                  "**-**" +
                                  contact?.number.slice(-2)
                                : formatSerializedId(
                                    contact?.number
                                  )?.slice(0, -6) +
                                  "**-**" +
                                  contact?.number?.slice(-2)
                              : contact.isGroup
                              ? contact.number
                              : formatSerializedId(contact?.number)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography className={classes.contactEmail}>{contact.email || "-"}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          {contact.active ? (
                            <CheckCircleIcon className={classes.statusActive} fontSize="small" />
                          ) : (
                            <CancelIcon className={classes.statusInactive} fontSize="small" />
                          )}
                        </TableCell>
                        <TableCell align="center">
                          <div className={classes.actionButtons}>
                            <IconButton
                              size="small"
                              className={`${classes.channelIcon} ${
                                contact.channel === "whatsapp"
                                  ? classes.whatsappIcon
                                  : contact.channel === "instagram"
                                  ? classes.instagramIcon
                                  : contact.channel === "facebook"
                                  ? classes.facebookIcon
                                  : ""
                              }`}
                              disabled={!contact.active}
                              onClick={() => {
                                setContactTicket(contact);
                                setNewTicketModalOpen(true);
                              }}
                              title={contact.channel === "whatsapp" ? "WhatsApp" : contact.channel === "instagram" ? "Instagram" : "Facebook"}
                            >
                              {contact.channel === "whatsapp" && (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                  <path d="M17.472 14.382C17.015 14.153 15.207 13.261 14.787 13.108C14.367 12.955 14.059 12.879 13.751 13.337C13.443 13.795 12.763 14.612 12.493 14.92C12.223 15.228 11.953 15.266 11.496 15.037C11.039 14.808 9.491 14.295 7.665 12.671C6.229 11.401 5.289 9.823 5.019 9.365C4.749 8.907 4.989 8.657 5.218 8.429C5.423 8.225 5.675 7.899 5.904 7.629C6.133 7.359 6.209 7.165 6.361 6.857C6.513 6.549 6.437 6.279 6.323 6.05C6.209 5.821 5.271 4.011 4.889 3.095C4.507 2.179 4.125 2.293 3.855 2.293C3.585 2.293 3.277 2.255 2.969 2.255C2.661 2.255 2.166 2.369 1.746 2.827C1.326 3.285 0.357 4.177 0.357 5.987C0.357 7.797 1.784 9.531 2.013 9.839C2.242 10.147 5.289 14.687 9.913 16.307C14.537 17.927 14.537 17.353 15.369 17.277C16.201 17.201 17.701 16.385 18.007 15.531C18.313 14.677 18.313 13.947 18.199 13.756C18.085 13.565 17.777 13.451 17.472 14.382Z" fill="white"/>
                                  <path d="M20.52 3.449C18.24 1.245 15.24 0 12.045 0C5.463 0 0.104 5.334 0.104 11.893C0.104 13.988 0.65 16.045 1.686 17.855L0 24L6.335 22.346C8.085 23.296 10.05 23.796 12.045 23.796C18.627 23.796 23.986 18.462 23.986 11.903C23.986 8.726 22.8 5.653 20.52 3.449ZM12.045 21.785C10.27 21.785 8.528 21.309 7.003 20.41L6.627 20.181L2.87 21.231L3.934 17.579L3.686 17.188C2.699 15.612 2.174 13.779 2.174 11.893C2.174 6.488 6.597 2.088 12.045 2.088C14.69 2.088 17.19 3.087 19.05 4.935C20.91 6.783 21.916 9.267 21.916 11.903C21.916 17.308 17.493 21.785 12.045 21.785Z" fill="white"/>
                                </svg>
                              )}
                              {contact.channel === "instagram" && (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                  <rect x="2" y="2" width="20" height="20" rx="5" stroke="white" strokeWidth="2"/>
                                  <circle cx="12" cy="12" r="4" stroke="white" strokeWidth="2"/>
                                  <circle cx="18" cy="6" r="1" fill="white"/>
                                </svg>
                              )}
                              {contact.channel === "facebook" && (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                  <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24V15.563H7.078V12.073H10.125V9.413C10.125 6.387 11.917 4.716 14.658 4.716C15.97 4.716 17.344 4.952 17.344 4.952V7.92H15.83C14.34 7.92 13.875 8.853 13.875 9.807V12.073H17.203L16.671 15.563H13.875V24C19.612 23.094 24 18.1 24 12.073Z" fill="white"/>
                                </svg>
                              )}
                            </IconButton>

                            <IconButton
                              size="small"
                              className={classes.editIcon}
                              onClick={() => hadleEditContact(contact.id)}
                              title="Editar contato"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M18.5 2.50001C18.8978 2.10219 19.4374 1.87869 20 1.87869C20.5626 1.87869 21.1022 2.10219 21.5 2.50001C21.8978 2.89784 22.1213 3.4374 22.1213 4.00001C22.1213 4.56262 21.8978 5.10219 21.5 5.50001L12 15L8 16L9 12L18.5 2.50001Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </IconButton>

                            <IconButton
                              size="small"
                              className={contact.active ? classes.blockIcon : classes.activateIcon}
                              onClick={
                                contact.active
                                  ? () => {
                                      setConfirmOpen(true);
                                      setBlockingContact(contact);
                                    }
                                  : () => {
                                      setConfirmOpen(true);
                                      setUnBlockingContact(contact);
                                    }
                              }
                              title={contact.active ? "Bloquear contato" : "Desbloquear contato"}
                            >
                              {contact.active ? (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                  <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2"/>
                                  <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                  <circle cx="12" cy="16" r="1" fill="currentColor"/>
                                </svg>
                              ) : (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                  <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2"/>
                                  <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C12.7255 2 13.4399 2.15519 14.0961 2.45672" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                                  <circle cx="12" cy="16" r="1" fill="currentColor"/>
                                </svg>
                              )}
                            </IconButton>

                            <Can
                              role={user.profile}
                              perform="contacts-page:deleteContact"
                              yes={() => (
                                <IconButton
                                  size="small"
                                  className={classes.deleteIcon}
                                  onClick={(e) => {
                                    setConfirmOpen(true);
                                    setDeletingContact(contact);
                                  }}
                                  title="Deletar contato"
                                >
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                    <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M10 11V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M14 11V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                  </svg>
                                </IconButton>
                              )}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {loading && <TableRowSkeleton avatar columns={7} />}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}

          {tabValue === 1 && (
            <Box className={classes.mapContainer}>
              <Box className={classes.mapHeader}>
                <Box className={classes.mapHeaderContent}>
                  <Box className={classes.mapHeaderIcon}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                      <path d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="12" cy="10" r="3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </Box>
                  <Box className={classes.mapHeaderText}>
                    <Typography className={classes.mapTitle}>
                      Distribuição Geográfica
                    </Typography>
                    <Typography className={classes.mapSubtitle}>
                      Visualize a localização dos seus contatos por estado
                    </Typography>
                  </Box>
                </Box>
                <Box className={classes.mapStats}>
                  <Box>
                    <Typography className={classes.mapStatsNumber}>
                      {contacts.length}
                    </Typography>
                    <Typography className={classes.mapStatsLabel}>
                      Contatos Totais
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Box className={classes.legendSection}>
                <Box className={classes.legendHeader}>
                  <Typography className={classes.legendTitle}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="3" width="7" height="7" rx="1" stroke="#0D3999" strokeWidth="2"/>
                      <rect x="14" y="3" width="7" height="7" rx="1" stroke="#0D3999" strokeWidth="2"/>
                      <rect x="3" y="14" width="7" height="7" rx="1" stroke="#0D3999" strokeWidth="2"/>
                      <rect x="14" y="14" width="7" height="7" rx="1" stroke="#0D3999" strokeWidth="2"/>
                    </svg>
                    Contatos por Estado
                  </Typography>
                </Box>
                <Box className={classes.legendGrid}>
                  {Object.entries(stateCounts)
                    .sort((a, b) => b[1] - a[1])
                    .map(([state, count]) => (
                      <Box key={state} className={classes.legendItem}>
                        <div className={classes.legendColor} />
                        <Typography className={classes.legendText}>
                          {state}
                        </Typography>
                        <Typography className={classes.legendCount}>
                          {count}
                        </Typography>
                      </Box>
                    ))}
                </Box>
              </Box>

              <Box className={classes.mapViewContainer}>
                <Box className={classes.mapWrapper}>
                  <ComposableMap
                    projection="geoMercator"
                    projectionConfig={{
                      scale: 600,
                      center: [-53, -15],
                    }}
                    style={{ 
                      width: "100%", 
                      height: "auto",
                      minHeight: "600px",
                    }}
                  >
                    <Geographies geography={geoUrl}>
                      {({ geographies }) =>
                        geographies.map((geo) => {
                          const state = geo.properties.name;
                          const count = stateCounts[state] || 0;
                          const maxCount = Math.max(...Object.values(stateCounts));
                          const intensity = count > 0 ? 0.3 + (count / maxCount) * 0.7 : 0;

                          return (
                            <Geography
                              key={geo.rsmKey}
                              geography={geo}
                              fill={count > 0 ? `rgba(13, 57, 153, ${intensity})` : "#E8E8E8"}
                              stroke="#FFFFFF"
                              strokeWidth={1.5}
                              style={{
                                default: {
                                  outline: "none",
                                },
                                hover: {
                                  fill: "#0D3999",
                                  stroke: "#FFFFFF",
                                  strokeWidth: 2,
                                  outline: "none",
                                  cursor: "pointer",
                                },
                                pressed: {
                                  outline: "none",
                                },
                              }}
                            />
                          );
                        })
                      }
                    </Geographies>
                    {markers.map(({ name, coordinates, markerOffset }) => {
                      const hasContacts = Object.keys(stateCounts).some(state => 
                        state.includes(name) || name.includes(state.split('/')[0])
                      );
                      
                      return (
                        <Marker key={name} coordinates={coordinates}>
                          <circle
                            r={hasContacts ? 6 : 4}
                            fill={hasContacts ? "#EF4444" : "#94A3B8"}
                            stroke="#FFFFFF"
                            strokeWidth={2}
                            style={{
                              cursor: "pointer",
                            }}
                          />
                          <text
                            textAnchor="middle"
                            y={markerOffset}
                            style={{
                              fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                              fill: "#334155",
                              fontSize: "11px",
                              fontWeight: 600,
                              pointerEvents: "none",
                            }}
                          >
                            {name}
                          </text>
                        </Marker>
                      );
                    })}
                  </ComposableMap>
                </Box>
              </Box>
            </Box>
          )}
        </Paper>
      </main>
    </div>
  );
};

export default Contacts;