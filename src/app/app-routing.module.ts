import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NotFoundPageComponent } from './common-components/not-found-page/not-found-page.component';
import { LoginComponent } from './login/login.component';
import { AuthGuard } from './auth/auth.guard';
import { HomeComponent } from './common-components/home/home.component';

const routes: Routes = [
  { path: '', component: LoginComponent, pathMatch: 'full' },

  { path: 'home', component: HomeComponent, canActivate: [AuthGuard] },


  {
    path: "user",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/user-master/user-master.module").then(
        (module) => module.UserMasterModule
      ),
  },

  {
    path: "material",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/cargo-master/cargo-master.module").then(
        (module) => module.CargoMasterModule
      ),
  },
  {
    path: "3d-view",
    canActivate: [AuthGuard],

    loadChildren: () =>
      import("src/app/pages/three-dview/three-dview.module").then(
        (module) => module.ThreeDViewModule
      ),
  },
  {
    path: "3d-view-two",
   canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/three-dview-two/three-dview-two.module").then(
        (module) => module.ThreeDviewTwoModule
      ),
  },
  {
    path: "stockyard-allocation",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/stockyard-allocation/stockyard-allocation.module").then(
        (module) => module.StockyardAllocationModule
      ),
  },
  {
    path: "washing-operations",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/washing-operations/washing-operations.module").then(
        (module) => module.WashingOperationsModule
      ),
  },
  {
    path: "vessel-planning",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/vessel-planning/vessel-planning.module").then(
        (module) => module.VesselPlanningModule
      ),
  },
  {
    path: "jetty-movement-control",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/jetty-movement-control/jetty-movement-control.module").then(
        (module) => module.JettyMovementControlModule
      ),
  },

  {
    path: "transporter-booking",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/transporter-booking/transporter-booking.module").then(
        (module) => module.TransporterBookingModule
      ),
  },

  {
    path: "transporter-booking",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/transporter-booking/transporter-booking.module").then(
        (module) => module.TransporterBookingModule
      ),
  },

    {
    path: "vehicle-tagging",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/vehicle-tagging/vehicle-tagging.module").then(
        (module) => module.VehicleTaggingModule
      ),
  },

   {
    path: "slot-allocation",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/slot-allocation/slot-allocation.module").then(
        (module) => module.SlotAllocationModule
      ),
  },
   {
    path: "driver-vehicle-assignment",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/driver-vehicle-assignment/driver-vehicle-assignment.module").then(
        (module) => module.DriverVehicleAssignmentModule
      ),
  },

     {
    path: "vessel-vehicle-driver-assignment",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/vessel-vehicle-driver-assignment/vessel-vehicle-driver-assignment.module").then(
        (module) => module.VesselVehicleDriverAssignmentModule
      ),
  },

  {
    path: "external-parking",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/external-parking/external-parking.module").then(
        (module) => module.ExternalParkingModule
      ),
  },

  {
    path: "unloading-bay",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/unloading-bay/unloading-bay.module").then(
        (module) => module.UnloadingBayModule
      ),
  },
  {
    path: "vehicle-receiving",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/vehicle-receiving/vehicle-receiving.module").then(
        (module) => module.VehicleReceivingModule
      ),
  },
  {
    path: "pdi-inspection",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/pdi-inspection/pdi-inspection.module").then(
        (module) => module.PdiInspectionModule
      ),
  },

  {
    path: "rfid-tagging",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/rfid-tagging/rfid-tagging.module").then(
        (module) => module.RFIDTaggingModule
      ),
  },
  {
    path: "buffer-yard",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/buffer-yard-allocation/buffer-yard-allocation.module").then(
        (module) => module.BufferYardAllocationModule
      ),
  },
  {
    path: "yard-audit",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/transaction/yard-audit/yard-audit.module").then(
        (module) => module.YardAuditModule
      ),
  },
  {
    path: "rfid-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/rfid-master/rfid-master.module").then(
        (module) => module.RfidMasterModule
      ),
  },
  {
    path: "transporter-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/transporter-master/transporter-master.module").then(
        (module) => module.TransporterMasterModule
      ),
  },

    {
    path: "check-list-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/check-list-master/check-list-master.module").then(
        (module) => module.CheckListMasterModule
      ),
  },



  {
    path: "driver-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/driver-master/driver-master.module").then(
        (module) => module.DriverMasterModule
      ),
  },

  {
    path: "vessel-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/vessel-master/vessel-master.module").then(
        (module) => module.VesselMasterModule
      ),
  },

  {
    path: "trailer-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/trailer-master/trailer-master.module").then(
        (module) => module.TrailerMasterModule
      ),
  },

  {
    path: "yard-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/yard-master/yard-master.module").then(
        (module) => module.YardMasterModule
      ),
  },
    {
    path: "damage-type-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/damage-type-master/damage-type-master.module").then(
        (module) => module.DamageTypeMasterModule
      ),
  },
      {
    path: "deck-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/deck-master/deck-master.module").then(
        (module) => module.DeckMasterModule
      ),
  },

  {
    path: "vehicle-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/vehicle-master/vehicle-master.module").then(
        (module) => module.VehicleMasterModule
      ),
  },

    {
    path: "vessel-category",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/vessel-category/vessel-category.module").then(
        (module) => module.VesselCategoryModule
      ),
  },
    {
    path: "slot-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/slot-master/slot-master.module").then(
        (module) => module.SlotMasterModule
      ),
  },
   {
    path: "shift-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/shift-master/shift-master.module").then(
        (module) => module.ShiftMasterModule
      ),
  },
     {
    path: "driver-on-duty-master",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/driver-on-duty-master/driver-on-duty-master.module").then(
        (module) => module.DriverOnDutyMasterModule
      ),
  },

  {
    path: "trailer-turnaround-time",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Reports/trailer-turnaround-time/trailer-turnaround-time.module").then(
        (module) => module.TrailerTurnaroundTimeModule
      ),
  },

  {
    path: "trailer-productivity",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Reports/trailer-productivity/trailer-productivity.module").then(
        (module) => module.TrailerProductivityModule
      ),
  },

  {
    path: "jetty-movement-validation",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Reports/jetty-movement-validation-report/jetty-movement-validation-report.module").then(
        (module) => module.JettyMovementValidationReportModule
      ),
  },

  {
    path: "vessel-loading-progress",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Reports/vessel-loading-progress-report/vessel-loading-progress-report.module").then(
        (module) => module.VesselLoadingProgressReportModule
      ),
  },

  {
    path: "damage-HOLD-Vehicles",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Reports/damage-hold-vehicles/damage-hold-vehicles.module").then(
        (module) => module.DamageHOLDVehiclesModule
      ),
  },


  {
    path: "yard-Audit-Reconciliation",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Reports/yard-audit-reconciliation/yard-audit-reconciliation.module").then(
        (module) => module.YardAuditReconciliationModule
      ),
  },


  {
    path: "pdi-inspection-report",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Reports/pdi-inspection-report/pdi-inspection-report.module").then(
        (module) => module.PdiInspectionReportModule
      ),
  },

  {
    path: "vessel-loading-progress-report",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Reports/vessel-loading-progress-report/vessel-loading-progress-report.module").then(
        (module) => module.VesselLoadingProgressReportModule
      ),
  },

  {
    path: "unloading-bay-assign",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Reports/unloading-bay-assign/unloading-bay-assign.module").then(
        (module) => module.UnloadingBayAssignModule
      ),
  },

{
    path: "zone",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/zone-master/zone-master.module").then(
        (module) => module.ZoneMasterModule
      ),
  },

  {
    path: "bay",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/masters/bay-master/bay-master.module").then(
        (module) => module.BayMasterModule
      ),
  },

   {
    path: "workflow-action",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Actions/workflow-action/workflow-action.module").then(
        (module) => module.WorkflowActionModule
      ),
  },

    {
    path: "workflow-notification",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Actions/workflow-notification/workflow-notification.module").then(
        (module) => module.WorkflowNotificationModule
      ),
  },

  {
    path: "workflow-definition",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Configurations/workflow-defination/workflow-defination.module").then(
        (module) => module.WorkflowDefinationModule
      ),
  },

  {
    path: "workflow-step",
    canActivate: [AuthGuard],
    loadChildren: () =>
      import("src/app/pages/Configurations/workflow-step/workflow-step.module").then(
        (module) => module.WorkflowStepModule
      ),
  },

  // {
  //   path: "gate-entry",
  //   canActivate: [AuthGuard],
  //   loadChildren: () =>
  //     import("src/app/pages/transaction/gate-entry/gate-entry.module").then(
  //       (module) => module.GateEntryModule
  //     ),
  // },



  { path: '', redirectTo: '', pathMatch: 'full' },
  { path: '**', component: NotFoundPageComponent },
];

@NgModule({
    imports: [RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule],
})
export class AppRoutingModule { }
