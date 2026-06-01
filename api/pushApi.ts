import axios from "axios";

export async function savePushToken(token: string) {
  await axios.post("https://your-api.com/push/register", {
    token,
  });
}
