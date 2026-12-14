import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface ApiEndpoint {
  id: string;
  name: string;
  path: string;
  method: string;
  description?: string;
}

export interface Connection {
  id: string;
  brand: string;
  product: string;
  version?: string;
  endpoint: string;
  authType: "token" | "basic";
  swagger_address?: string;
  availableApis: ApiEndpoint[];
  selectedApis: string[];
  createdAt: number;
}

export interface SwaggerConfig {
  id: string;
  title: string;
  url: string;
  createdAt: number;
}

interface IntegrationState {
  connections: Connection[];
  addConnection: (connection: Omit<Connection, "id" | "createdAt">) => void;
  updateConnection: (id: string, updates: Partial<Connection>) => void;
  deleteConnection: (id: string) => void;
  selectApis: (connectionId: string, apiIds: string[]) => void;
  getSelectedApisForConnection: (connectionId: string) => ApiEndpoint[];
}

export const useIntegrationStore = create<IntegrationState>()(
  persist(
    (set, get) => ({
      connections: [],

      addConnection: (connection) => {
        const newConnection: Connection = {
          ...connection,
          id: `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          createdAt: Date.now(),
        };
        set((state) => ({
          connections: [...state.connections, newConnection],
        }));
      },

      updateConnection: (id, updates) => {
        set((state) => ({
          connections: state.connections.map((conn) =>
            conn.id === id ? { ...conn, ...updates } : conn,
          ),
        }));
      },

      deleteConnection: (id) => {
        set((state) => ({
          connections: state.connections.filter((conn) => conn.id !== id),
        }));
      },

      selectApis: (connectionId, apiIds) => {
        set((state) => ({
          connections: state.connections.map((conn) =>
            conn.id === connectionId ? { ...conn, selectedApis: apiIds } : conn,
          ),
        }));
      },

      getSelectedApisForConnection: (connectionId) => {
        const connection = get().connections.find((c) => c.id === connectionId);
        if (!connection) return [];
        return connection.availableApis.filter((api) =>
          connection.selectedApis.includes(api.id),
        );
      },
    }),
    {
      name: "integration-data",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
