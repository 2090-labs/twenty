import { useIsHomeNavigationMenuTabHidden } from '@/navigation-menu-item/display/hooks/useIsHomeNavigationMenuTabHidden';
import { useHomeNavigationMenuTab } from '@/navigation-menu-item/display/hooks/useHomeNavigationMenuTab';
import { useSwitchToNewAiChatInInboxChannel } from '@/inbox/hooks/useSwitchToNewAiChatInInboxChannel';
import { useGetNavigationMenuTabDisplay } from '@/navigation-menu-item/display/hooks/useGetNavigationMenuTabDisplay';
import { currentNavigationMenuItemFolderIdFamilyState } from '@/navigation-menu-item/common/states/currentNavigationMenuItemFolderIdFamilyState';
import { currentNavigationMenuTabIdState } from '@/navigation-menu-item/common/states/currentNavigationMenuTabIdState';
import { getNavigationMenuTabFolderKey } from '@/navigation-menu-item/common/utils/getNavigationMenuTabFolderKey';
import { useActiveNavigationMenuTab } from '@/navigation-menu-item/display/hooks/useActiveNavigationMenuTab';
import { useGetNavigationMenuTabLabel } from '@/navigation-menu-item/display/hooks/useGetNavigationMenuTabLabel';
import { useGetNavigationMenuTabAttentionLabel } from '@/navigation-menu-item/display/hooks/useGetNavigationMenuTabAttentionLabel';
import { useNavigationMenuChatAttention } from '@/navigation-menu-item/display/hooks/useNavigationMenuChatAttention';
import { useWorkspaceNavigationMenuContainers } from '@/navigation-menu-item/display/hooks/useWorkspaceNavigationMenuContainers';
import { MAIN_CONTEXT_STORE_INSTANCE_ID } from '@/context-store/constants/MainContextStoreInstanceId';
import { contextStoreCurrentObjectMetadataItemIdComponentState } from '@/context-store/states/contextStoreCurrentObjectMetadataItemIdComponentState';
import { useIsSettingsDrawer } from '@/navigation/hooks/useIsSettingsDrawer';
import { useIsSettingsPage } from '@/navigation/hooks/useIsSettingsPage';
import { currentMobileNavigationDrawerState } from '@/navigation/states/currentMobileNavigationDrawerState';
import { useFilteredObjectMetadataItems } from '@/object-metadata/hooks/useFilteredObjectMetadataItems';
import { useHasPermissionFlag } from '@/settings/roles/hooks/useHasPermissionFlag';
import { useOpenRecordsSearchPageInSidePanel } from '@/side-panel/hooks/useOpenRecordsSearchPageInSidePanel';
import { useSidePanelMenu } from '@/side-panel/hooks/useSidePanelMenu';
import { isNavigationDrawerExpandedState } from '@/ui/navigation/states/isNavigationDrawerExpanded';
import { navigationDrawerActiveTabState } from '@/ui/navigation/states/navigationDrawerActiveTabState';
import { NAVIGATION_DRAWER_TABS } from '@/ui/navigation/states/navigationDrawerTabs';
import { useSetAtomComponentState } from '@/ui/utilities/state/jotai/hooks/useSetAtomComponentState';
import { useSetAtomState } from '@/ui/utilities/state/jotai/hooks/useSetAtomState';
import { useIsFeatureEnabled } from '@/workspace/hooks/useIsFeatureEnabled';
import { NavigationMenuItemIcon } from '@/navigation-menu-item/display/components/NavigationMenuItemIcon';
import { useNavigationMenuItemsData } from '@/navigation-menu-item/display/hooks/useNavigationMenuItemsData';
import { getNavigationMenuItemComputedLink } from '@/navigation-menu-item/display/utils/getNavigationMenuItemComputedLink';
import { getNavigationMenuItemLabel } from '@/navigation-menu-item/display/utils/getNavigationMenuItemLabel';
import { objectMetadataItemsSelector } from '@/object-metadata/states/objectMetadataItemsSelector';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { viewsSelector } from '@/views/states/selectors/viewsSelector';
import { useLingui } from '@lingui/react/macro';
import { createElement } from 'react';
import { useStore } from 'jotai';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  INBOX_ATTENTION_LEVEL,
  type InboxAttentionLevel,
} from 'twenty-shared/ai';
import { AppPath, NavigationMenuItemType } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';
import {
  type IconComponent,
  IconDotsVertical,
  IconMessageCirclePlus,
  IconSearch,
} from 'twenty-ui/icon';
import {
  FeatureFlagKey,
  PermissionFlagType,
} from '~/generated-metadata/graphql';
import { isInboxPath } from '~/utils/isInboxPath';

type MobileNavigationBarItemName =
  | 'home'
  | 'inbox'
  | 'search'
  | 'newAiChat'
  | `nav-${string}`
  | `tab-${string}`;

type MobileNavigationBarItem = {
  name: MobileNavigationBarItemName;
  label: string;
  Icon: IconComponent;
  onClick: () => void;
  attentionLevel?: InboxAttentionLevel;
  hasDividerAfter?: boolean;
};

export const useMobileNavigationBarItems = (): {
  items: MobileNavigationBarItem[];
  activeItemName: MobileNavigationBarItemName | '';
} => {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { closeSidePanelMenu } = useSidePanelMenu();
  const { openRecordsSearchPage } = useOpenRecordsSearchPageInSidePanel();
  const { switchToNewAiChat } = useSwitchToNewAiChatInInboxChannel();
  const isSettingsPage = useIsSettingsPage();
  const isSettingsDrawer = useIsSettingsDrawer();
  const { alphaSortedActiveNonSystemObjectMetadataItems } =
    useFilteredObjectMetadataItems();
  const hasAiPermission = useHasPermissionFlag(PermissionFlagType.AI);
  const isAiChatInboxEnabled = useIsFeatureEnabled(
    FeatureFlagKey.IS_AI_CHAT_INBOX_ENABLED,
  );
  const getNavigationMenuTabDisplay = useGetNavigationMenuTabDisplay();
  const navigationMenuTabs = useWorkspaceNavigationMenuContainers({
    type: NavigationMenuItemType.TAB,
    containerId: null,
  });
  const activeNavigationMenuTab = useActiveNavigationMenuTab();
  const isHomeNavigationMenuTabHidden = useIsHomeNavigationMenuTabHidden();
  const { getTabChatAttentionLevel } = useNavigationMenuChatAttention();
  const getNavigationMenuTabAttentionLabel =
    useGetNavigationMenuTabAttentionLabel();
  const getNavigationMenuTabLabel = useGetNavigationMenuTabLabel();
  const { homeNavigationMenuTabLabel, HomeNavigationMenuTabIcon } =
    useHomeNavigationMenuTab();
  const setCurrentNavigationMenuTabId = useSetAtomState(
    currentNavigationMenuTabIdState,
  );
  const setNavigationDrawerActiveTab = useSetAtomState(
    navigationDrawerActiveTabState,
  );
  const store = useStore();
  // The tab bar's own tabs: the first four items of the first menu section that has any.
  const navigationMenuSections = useWorkspaceNavigationMenuContainers({
    type: NavigationMenuItemType.SECTION,
    containerId: null,
  });
  const { workspaceNavigationMenuItems } = useNavigationMenuItemsData();
  const primaryNavigationMenuItems =
    navigationMenuSections
      .map((section) =>
        workspaceNavigationMenuItems
          .filter(
            (item) =>
              item.parentId === section.id &&
              item.type !== NavigationMenuItemType.FOLDER &&
              item.type !== NavigationMenuItemType.SECTION,
          )
          .sort((first, second) => first.position - second.position),
      )
      .find((items) => items.length > 0) ?? [];
  const allObjectMetadataItems = useAtomStateValue(objectMetadataItemsSelector);
  const views = useAtomStateValue(viewsSelector);

  const setContextStoreCurrentObjectMetadataItemId = useSetAtomComponentState(
    contextStoreCurrentObjectMetadataItemIdComponentState,
    MAIN_CONTEXT_STORE_INSTANCE_ID,
  );
  const setCurrentMobileNavigationDrawer = useSetAtomState(
    currentMobileNavigationDrawerState,
  );
  const setIsNavigationDrawerExpanded = useSetAtomState(
    isNavigationDrawerExpandedState,
  );

  // Expansion state is shared with the desktop drawer, so a tap outside settings must not collapse it.
  const closeSettingsDrawer = () => {
    if (!isSettingsDrawer) {
      return;
    }

    setCurrentMobileNavigationDrawer('main');
    setIsNavigationDrawerExpanded(false);
  };

  // Replace like desktop so going back doesn't land in the settings just left.
  const openHomePageOnTab = (tabId: string | null) => {
    closeSidePanelMenu();
    closeSettingsDrawer();

    const isReopeningCurrentTab =
      pathname === AppPath.Home &&
      store.get(navigationDrawerActiveTabState.atom) ===
        NAVIGATION_DRAWER_TABS.NAVIGATION_MENU &&
      (activeNavigationMenuTab?.id ?? null) === tabId;

    setNavigationDrawerActiveTab(NAVIGATION_DRAWER_TABS.NAVIGATION_MENU);
    setCurrentNavigationMenuTabId(tabId);

    if (isReopeningCurrentTab) {
      store.set(
        currentNavigationMenuItemFolderIdFamilyState.atomFamily(
          getNavigationMenuTabFolderKey(tabId),
        ),
        null,
      );
    }

    navigate(AppPath.Home, { replace: isSettingsDrawer });
  };

  const isOnInboxPage = isInboxPath(pathname);

  const getActiveItemName = (): MobileNavigationBarItemName | '' => {
    if (isOnInboxPage) {
      return 'inbox';
    }

    if (pathname !== AppPath.Home) {
      return '';
    }

    return isDefined(activeNavigationMenuTab)
      ? `tab-${activeNavigationMenuTab.id}`
      : 'home';
  };

  const activeItemName = getActiveItemName();
  const homeChatAttentionLevel =
    activeItemName === 'home'
      ? INBOX_ATTENTION_LEVEL.NONE
      : getTabChatAttentionLevel(null);

  const homeItem: MobileNavigationBarItem = {
    name: 'home',
    label: getNavigationMenuTabAttentionLabel({
      tabName: homeNavigationMenuTabLabel,
      attentionLevel: homeChatAttentionLevel,
    }),
    Icon: HomeNavigationMenuTabIcon,
    onClick: () => openHomePageOnTab(null),
    attentionLevel: homeChatAttentionLevel,
  };

  const primaryItems = primaryNavigationMenuItems
    .slice(0, 4)
    .map((item) => ({
      item,
      link: getNavigationMenuItemComputedLink({
        item,
        objectMetadataItems: allObjectMetadataItems,
        views,
      }),
    }))
    .filter(({ link }) => link !== '');

  const activePrimaryItem = primaryItems.find(
    ({ link }) => pathname === link || pathname.startsWith(`${link}/`),
  );

  const isMenuOpen = activeItemName !== '';

  const menuItems: MobileNavigationBarItem[] = [

      ...(isHomeNavigationMenuTabHidden ? [] : [homeItem]),
      ...navigationMenuTabs.map((tab, index): MobileNavigationBarItem => {
        const attentionLevel =
          activeItemName === `tab-${tab.id}`
            ? INBOX_ATTENTION_LEVEL.NONE
            : getTabChatAttentionLevel(tab.id);

        return {
          name: `tab-${tab.id}`,
          label: getNavigationMenuTabAttentionLabel({
            tabName: getNavigationMenuTabLabel(tab),
            attentionLevel,
          }),
          Icon: getNavigationMenuTabDisplay(tab).Icon,
          onClick: () => openHomePageOnTab(tab.id),
          attentionLevel,
          hasDividerAfter: index === navigationMenuTabs.length - 1,
        };
      }),
      {
        name: 'search',
        label: t`Search`,
        Icon: IconSearch,
        onClick: () => {
          closeSidePanelMenu();
          closeSettingsDrawer();

          if (isSettingsPage) {
            const firstObjectMetadataItem =
              alphaSortedActiveNonSystemObjectMetadataItems[0];
            if (isDefined(firstObjectMetadataItem)) {
              setContextStoreCurrentObjectMetadataItemId(
                firstObjectMetadataItem.id,
              );
            }
          }

          openRecordsSearchPage();
        },
      },
      ...(hasAiPermission && !isAiChatInboxEnabled
        ? [
            {
              name: 'newAiChat' as const,
              label: t`New AI chat`,
              Icon: IconMessageCirclePlus,
              onClick: () => {
                closeSidePanelMenu();
                closeSettingsDrawer();
                switchToNewAiChat();
              },
            },
          ]
        : []),
  ];

  // On the menu screen the bar keeps the menu's own tabs, search and chat.
  if (isMenuOpen || primaryItems.length === 0) {
    return { activeItemName, items: menuItems };
  }

  return {
    activeItemName: isDefined(activePrimaryItem)
      ? `nav-${activePrimaryItem.item.id}`
      : '',
    items: [
      ...primaryItems.map(
        ({ item, link }): MobileNavigationBarItem => ({
          name: `nav-${item.id}`,
          label: getNavigationMenuItemLabel(
            item,
            allObjectMetadataItems,
            views,
          ),
          Icon: (() =>
            createElement(NavigationMenuItemIcon, {
              navigationMenuItem: item,
            })) as unknown as IconComponent,
          onClick: () => {
            closeSidePanelMenu();
            closeSettingsDrawer();
            navigate(link);
          },
        }),
      ),
      {
        name: 'home',
        label: t`More`,
        Icon: IconDotsVertical,
        onClick: () => openHomePageOnTab(null),
        attentionLevel: homeChatAttentionLevel,
      },
    ],
  };
};
