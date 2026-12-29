import { adminApiClient } from "./api";

export const getTopListedStats = () =>
  adminApiClient.get("top-listed/stats").then((response) => response.data);

export const getTopListedItems = (params) =>
  adminApiClient
    .get("top-listed/items", { params })
    .then((response) => response.data);

export const toggleTopListedEntity = (entityType, entityId) =>
  adminApiClient
    .patch("top-listed/toggle", { entityType, entityId })
    .then((response) => response.data);
