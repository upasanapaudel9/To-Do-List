import { getLocalStorageData } from "../user/login.service";

export async function getHeadingText() {
  return "Manage your day, one task at a time!";
}

export async function showAlert() {
  alert("You clicked a button!");
}

export async function checkLogin() {
  const profileData: any = await getLocalStorageData();

  if (profileData?.token && profileData?.userId) {
    return true;
  } else {
    return false;
  }
}
