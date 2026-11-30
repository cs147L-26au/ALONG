import AsyncStorage from "@react-native-async-storage/async-storage";
import { createSupabaseBackend } from "../services/supabase";
import { CloudStorage } from "./CloudStorage";

// Auth credentials remain in the bare AsyncStorage adapter, outside these documents.
export const userStorage = new CloudStorage(AsyncStorage, createSupabaseBackend());
