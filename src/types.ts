/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum AppPage {
  HOME = 'home',
  SOCIAL_CARE = 'social-care',
  QUERY_STATUS = 'query-status',
  QI_CARD = 'qi-card',
  TERMS = 'terms',
  ABOUT = 'about',
  CONTACT = 'contact',
  MANAGER_LOGIN = 'manager-login',
  MANAGER_DASHBOARD = 'manager-dashboard'
}

export enum DashboardTab {
  INFO = 'info',
  APPLICATIONS = 'applications',
  QI_CARD_REQS = 'qi-card-reqs',
  PAGES = 'pages',
  NEWS = 'news',
  IMAGES = 'images',
  FIELDS = 'fields',
  USERS = 'users',
  SETTINGS = 'settings',
  BACKUP = 'backup',
  ACTIVITY_LOG = 'activity-log',
  VISUAL_IDENTITY = 'visual-identity',
  HOME_MANAGEMENT = 'home-management'
}

export interface NavItem {
  id: AppPage;
  label: string;
  iconName: string;
}
