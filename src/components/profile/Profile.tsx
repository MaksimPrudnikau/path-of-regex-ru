import { ProfileControlsContext, type ProfileControls } from "./context";
import { ProfileDropdown } from "./Dropdown";
import { ProfileButtons } from "./ProfileButtons";

export function Profile(props: { controls: ProfileControls }) {
  return (
    <ProfileControlsContext.Provider value={props.controls}>
      <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
        <span>Профиль</span>
        <ProfileDropdown />
        <ProfileButtons />
      </div>
    </ProfileControlsContext.Provider>
  );
}
