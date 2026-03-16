# Refactor Plan

We want the dashboard to behaive as follows:
1. entering /. check users role. if owner stay on / and render organization wide dashboard
2. entering /. check users role. if location_manager get the locations he has access to. get last visited from cookie. if still has access redirect to it. if not show select location page
3. the organization dashboard will show these details:
   1. overview and analiticy about locations
   2. catalog manager. List/Edit main/global catalog. filter by location etc. create for locations
   3. user management
   4. location management