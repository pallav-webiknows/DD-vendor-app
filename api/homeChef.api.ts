import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const homeChefApi = {
  addItemInPlan: (payload: any) =>
    api.post(ENDPOINTS.HOME_CHEF_FLOW.ADD_ITEM_IN_PLAN, payload),
  getMenuList: () => api.get(ENDPOINTS.HOME_CHEF_FLOW.GET_ITEMS_PLAN),
  deleteItem: (id: number) =>
    api.delete(ENDPOINTS.HOME_CHEF_FLOW.DELETE_ITEM(id)),
};
