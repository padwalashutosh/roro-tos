import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnDestroy
} from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { ThreeDviewService } from 'src/app/services/three-dview.service';

@Component({
  selector: 'app-three-dview',
  templateUrl: './three-dview.component.html',
  styleUrls: ['./three-dview.component.scss']
})
export class ThreeDViewComponent implements AfterViewInit, OnDestroy {

  @ViewChild('rendererContainer', { static: false })
  rendererContainer!: ElementRef<HTMLDivElement>;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private animationFrameId!: number;

  private containerMeshes: THREE.Mesh[] = [];
  private hoveredMesh: THREE.Mesh | null = null;

  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();

  showTooltip = false;
  tooltipPos = { x: 0, y: 0 };
  tooltipData: any = null;

dashboardStats = {
  totalCount: 0,
  hold: 0,
  washPending: 0,
  washCompleted: 0,
  pdiCompleted: 0,
  mainYardParked: 0,
  bufferYardParked: 0
};

  constructor(private threeDService: ThreeDviewService) {}

  ngAfterViewInit(): void {
    this.initThree();
    this.createGround();
    this.createZones();
    this.loadDashboardData();
    this.animate();
  }

  // ────────────────────────────────────────────────
  //                   INIT SCENE
  // ────────────────────────────────────────────────
  private initThree() {
    const host = this.rendererContainer.nativeElement;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f172a);

    this.camera = new THREE.PerspectiveCamera(
      60,
      host.clientWidth / host.clientHeight,
      0.1,
      1000
    );
    this.camera.position.set(20, 10, 80);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(host.clientWidth, host.clientHeight);
    this.renderer.shadowMap.enabled = true;
    host.appendChild(this.renderer.domElement);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(100, 150, 100);
    dirLight.castShadow = true;
    this.scene.add(dirLight);

    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambient);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;

    this.renderer.domElement.addEventListener('mousemove', this.onMouseMove);
  }

  // ────────────────────────────────────────────────
  //                   GROUND
  // ────────────────────────────────────────────────
  private createGround() {
    const groundGeo = new THREE.PlaneGeometry(300, 300);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.9
    });

    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);
  }

  // ────────────────────────────────────────────────
  //                   ZONES (visual background)
  // ────────────────────────────────────────────────
  private createZones() {
    const zones: Record<string, number> = {
      EXPORT: 0x1e88e5,
      IMPORT: 0x43a047,
      HOLD: 0xe53935,
      WASH: 0x8e24aa
    };

    let index = 0;
    Object.keys(zones).forEach(zone => {
      const geo = new THREE.PlaneGeometry(60, 120);
      const mat = new THREE.MeshStandardMaterial({
        color: zones[zone],
        transparent: true,
        opacity: 0.15
      });

      const plane = new THREE.Mesh(geo, mat);
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(index * 80 - 120, 0.01, 0);
      this.scene.add(plane);

      index++;
    });
  }

  // ────────────────────────────────────────────────
  //          LOAD DASHBOARD DATA (PROBE + FETCH)
  // ────────────────────────────────────────────────
private loadDashboardData(): void {
  // STEP 1: PROBE FOR TOTAL COUNT
  const probePayload = { page: 0, size: 1 };

  this.threeDService
    .getThreeDViewDetails(probePayload)
    .subscribe({
      next: (probeRes: any) => {
        const totalElements = probeRes?.pageData?.totalElements || 0;

        if (totalElements === 0) {
          this.createVehicles([]);
          return;
        }

        // STEP 2: FETCH ALL RECORDS USING ACTUAL TOTAL
        const fullPayload = { page: 0, size: totalElements };

        this.threeDService
          .getThreeDViewDetails(fullPayload)
          .subscribe({
            next: (res: any) => {
              console.log('3D VIEW DATA', res);
              this.setDashboardStats(res?.data);
              const list = res?.data?.transDataDtoList || [];
              this.createVehicles(list);
            },
            error: (err) => {
              console.error(err);
            }
          });
      },
      error: (err) => {
        console.error(err);
      }
    });
}
  // ────────────────────────────────────────────────
  //              SET DASHBOARD STATS (TOP BAR)
  // ────────────────────────────────────────────────
 private setDashboardStats(data: any): void {
  if (!data) {
    return;
  }

  this.dashboardStats = {
    totalCount: data.totalCount || 0,
    hold: data.hold || 0,
    washPending: data.washPending || 0,
    washCompleted: data.washCompleted || 0,
    pdiCompleted: data.pdiCompleted || 0,
    mainYardParked: data.mainYardParked || 0,
    bufferYardParked: data.bufferYardParked || 0
  };
}

  // ────────────────────────────────────────────────
  //                   VEHICLES (FROM API)
  // ────────────────────────────────────────────────
  private createVehicles(transDataDtoList: any[]) {
    const width = 3;
    const height = 2;
    const length = 6;

    const colsPerRow = 12;

    transDataDtoList.forEach((trans, idx) => {
      const row = Math.floor(idx / colsPerRow);
      const col = idx % colsPerRow;

      const color = this.getColorForTrans(trans);

      const geo = new THREE.BoxGeometry(width, height, length);
      const mat = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.3,
        roughness: 0.6
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;

      mesh.position.set(
        col * 8 - 40,          // x
        height / 2,            // y
        row * 10 - 40          // z
      );

      mesh.userData = {
        vin: trans.vin,
        yard: trans.zone?.yard?.yardName || trans.slotMasterDto?.zone?.yard?.yardName || '-',
        zone: trans.zone?.zoneName || trans.slotMasterDto?.zone?.zoneName || '-',
        slot: trans.slotMasterDto?.slotCode || '-',
        row,
        column: col
      };

      this.scene.add(mesh);
      this.containerMeshes.push(mesh);
    });
  }

  // ────────────────────────────────────────────────
  //          COLOR BASED ON SLOT/ZONE PRESENCE
  // ────────────────────────────────────────────────
  private getColorForTrans(trans: any): number {
    // No slot/zone assigned yet
    if (!trans.zone && !trans.slotMasterDto) {
      return 0x90a4ae; // default/grey
    }

    const zoneTypeCode = trans.zone?.zoneType?.code || trans.slotMasterDto?.zone?.zoneType?.code;

    switch (zoneTypeCode) {
      case 'BUFFER':
        return 0x1e88e5;
      case 'MAIN_YARD':
        return 0x43a047;
      default:
        return 0x90a4ae;
    }
  }

  // ────────────────────────────────────────────────
  //                   HOVER / TOOLTIP
  // ────────────────────────────────────────────────
  private onMouseMove = (event: MouseEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.tooltipPos = { x, y };

    this.mouse.x = (x / rect.width) * 2 - 1;
    this.mouse.y = -(y / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.containerMeshes);

    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh;

      if (this.hoveredMesh && this.hoveredMesh !== mesh) {
        (this.hoveredMesh.material as THREE.MeshStandardMaterial).emissive?.setHex(0x000000);
      }

      this.hoveredMesh = mesh;
      (mesh.material as THREE.MeshStandardMaterial).emissive?.setHex(0x00ffff);

      this.tooltipData = mesh.userData;
      this.showTooltip = true;
    } else {
      if (this.hoveredMesh) {
        (this.hoveredMesh.material as THREE.MeshStandardMaterial).emissive?.setHex(0x000000);
      }
      this.hoveredMesh = null;
      this.showTooltip = false;
    }
  };

  // ────────────────────────────────────────────────
  //                   ANIMATION LOOP
  // ────────────────────────────────────────────────
  private animate() {
    this.animationFrameId = requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animationFrameId);
    this.renderer.domElement.removeEventListener('mousemove', this.onMouseMove);
    this.renderer.dispose();
    this.controls.dispose();
  }
}