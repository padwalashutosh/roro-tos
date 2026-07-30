import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import * as THREE from 'three';

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

import { ThreeDviewTwoService } from 'src/app/services/three-dview-two.service';

@Component({
  selector: 'app-three-dview-two',
  templateUrl: './three-dview-two.component.html',
  styleUrls: ['./three-dview-two.component.scss']
})
export class ThreeDviewTwoComponent
implements AfterViewInit, OnDestroy {

  @ViewChild('rendererContainer')
  rendererContainer!: ElementRef;

  private scene!: THREE.Scene;

  private camera!: THREE.PerspectiveCamera;

  private renderer!: THREE.WebGLRenderer;

  private controls!: OrbitControls;

  private animationFrameId!: number;

  private meshes: THREE.Mesh[] = [];

  private raycaster = new THREE.Raycaster();

  private mouse = new THREE.Vector2();

  showTooltip = false;

  tooltipPos = { x: 0, y: 0 };

  tooltipData: any = null;

  constructor(
    private threeDService: ThreeDviewTwoService,
    private cdr: ChangeDetectorRef
  ) {}

  // ====================================================
  // AFTER VIEW INIT
  // ====================================================

  ngAfterViewInit(): void {

    this.initThree();

    this.createGround();

    this.loadSlots();

    this.animate();

  }

  // ====================================================
  // INIT THREE
  // ====================================================

  private initThree(): void {

    const host = this.rendererContainer.nativeElement;

    // SCENE

    this.scene = new THREE.Scene();

    this.scene.background =
      new THREE.Color(0xe5e7eb);

    // CAMERA

    this.camera = new THREE.PerspectiveCamera(
      60,
      host.clientWidth / host.clientHeight,
      0.1,
      1000
    );

    this.camera.position.set(20, 25, 35);

    // RENDERER

    this.renderer = new THREE.WebGLRenderer({
      antialias: true
    });

    this.renderer.setSize(
      host.clientWidth,
      host.clientHeight
    );

    host.appendChild(this.renderer.domElement);

    // LIGHT

    const directionalLight =
      new THREE.DirectionalLight(
        0xffffff,
        1
      );

    directionalLight.position.set(
      50,
      100,
      50
    );

    this.scene.add(directionalLight);

    const ambientLight =
      new THREE.AmbientLight(
        0xffffff,
        0.7
      );

    this.scene.add(ambientLight);

    // GRID

    const grid = new THREE.GridHelper(
      200,
      50,
      0x888888,
      0xcccccc
    );

    this.scene.add(grid);

    // CONTROLS

    this.controls = new OrbitControls(
      this.camera,
      this.renderer.domElement
    );

    this.controls.enableDamping = true;

    this.controls.target.set(20, 0, 0);

    this.controls.update();

    // MOUSE MOVE

    this.renderer.domElement.addEventListener(
      'mousemove',
      this.onMouseMove
    );

    // WINDOW RESIZE

    window.addEventListener(
      'resize',
      this.onWindowResize
    );

  }

  // ====================================================
  // GROUND
  // ====================================================

  private createGround(): void {

    const geometry =
      new THREE.PlaneGeometry(300, 300);

    const material =
      new THREE.MeshStandardMaterial({

        color: 0xd1d5db

      });

    const ground =
      new THREE.Mesh(
        geometry,
        material
      );

    ground.rotation.x = -Math.PI / 2;

    this.scene.add(ground);

  }

  // ====================================================
  // LOAD SLOTS
  // ====================================================

  // private loadSlots(): void {

  //   const payload = {

  //     pageNumber: 0,

  //     pageSize: 10000000

  //   };

  //   this.threeDService
  //     .getAllSlots(payload)
  //     .subscribe({

  //       next: (res) => {

  //         const slots = res.dataList || [];

  //         console.log('SLOTS', slots);

  //         this.createLayout(slots);

  //       },

  //       error: (err) => {

  //         console.error(err);

  //       }

  //     });

  // }

private loadSlots(): void {
  // STEP 1: PROBE FOR TOTAL COUNT
  const probePayload = { pageNumber: 0, pageSize: 1 };

  this.threeDService
    .getAllSlots(probePayload)
    .subscribe({
      next: (probeRes) => {
        const totalElements = probeRes.pageData?.totalElements || 0;

        if (totalElements === 0) {
          this.createLayout([]);
          return;
        }

        // STEP 2: FETCH ALL SLOTS USING ACTUAL TOTAL
        const fullPayload = {
          pageNumber: 0,
          pageSize: totalElements
        };

        this.threeDService
          .getAllSlots(fullPayload)
          .subscribe({
            next: (res) => {
              const slots = res.dataList || [];
              console.log('SLOTS', slots);
              this.createLayout(slots);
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

  // ====================================================
  // CREATE LAYOUT
  // ====================================================

  private createLayout(slots: any[]): void {

    const zoneMap = new Map<string, any[]>();

    // GROUP BY ZONE

    slots.forEach(slot => {

      const zoneName =
        slot.zone?.zoneName || 'Unknown Zone';

      if (!zoneMap.has(zoneName)) {

        zoneMap.set(zoneName, []);

      }

      zoneMap.get(zoneName)?.push(slot);

    });

    let zoneIndex = 0;

    zoneMap.forEach((zoneSlots, zoneName) => {

      const baseX = zoneIndex * 30;

      // CREATE ZONE STRIP

      this.createZoneStrip(
        baseX,
        zoneName
      );

      // CREATE SLOT

      zoneSlots.forEach((slot, index) => {

        const x = baseX;

        const z = (index * 7) - 10;

        this.createSlot(
          slot,
          x,
          z
        );

      });

      zoneIndex++;

    });

  }

  // ====================================================
  // CREATE ZONE STRIP
  // ====================================================

  private createZoneStrip(
    x: number,
    zoneName: string
  ): void {

    const geometry =
      new THREE.BoxGeometry(
        12,
        0.5,
        35
      );

    const material =
      new THREE.MeshStandardMaterial({

        color: 0x94a3b8

      });

    const mesh =
      new THREE.Mesh(
        geometry,
        material
      );

    mesh.position.set(
      x,
      0,
      0
    );

    mesh.userData = {

      type: 'zone',

      zoneName: zoneName

    };

    this.scene.add(mesh);

  }

  // ====================================================
  // CREATE SLOT
  // ====================================================

  private createSlot(
    slot: any,
    x: number,
    z: number
  ): void {

    const geometry =
      new THREE.BoxGeometry(
        5,
        1.5,
        5
      );

    const material =
      new THREE.MeshStandardMaterial({

        color: this.getSlotColor(slot)

      });

    const mesh =
      new THREE.Mesh(
        geometry,
        material
      );

    mesh.position.set(
      x,
      1,
      z
    );

    mesh.userData = {

      type: 'slot',

      slotCode: slot.slotCode,

      occupied: slot.isOccupied,

      isActive: slot.isActive,

      zoneName: slot.zone?.zoneName,

      zoneCode: slot.zone?.zoneCode,

      yardName:
        slot.zone?.yard?.yardName,

      yardCode:
        slot.zone?.yard?.yardCode

    };

    this.scene.add(mesh);

    this.meshes.push(mesh);

  }

  // ====================================================
  // SLOT COLOR
  // ====================================================

  private getSlotColor(slot: any): number {

    // INACTIVE

    if (!slot.isActive) {

      return 0x6b7280;

    }

    // OCCUPIED

    if (slot.isOccupied) {

      return 0xef4444;

    }

    // AVAILABLE

    return 0x22c55e;

  }

  // ====================================================
  // MOUSE MOVE
  // ====================================================

  private onMouseMove = (
    event: MouseEvent
  ): void => {

    const rect =
      this.renderer.domElement.getBoundingClientRect();

    const x = event.clientX - rect.left;

    const y = event.clientY - rect.top;

    this.tooltipPos = { x, y };

    this.mouse.x =
      (x / rect.width) * 2 - 1;

    this.mouse.y =
      -(y / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(
      this.mouse,
      this.camera
    );

    const intersects =
      this.raycaster.intersectObjects(
        this.meshes
      );

    if (intersects.length > 0) {

      const mesh =
        intersects[0].object as THREE.Mesh;

      this.tooltipData =
        mesh.userData;

      this.showTooltip = true;

      this.cdr.detectChanges();

    } else {

      this.showTooltip = false;

      this.cdr.detectChanges();

    }

  };

  // ====================================================
  // WINDOW RESIZE
  // ====================================================

  private onWindowResize = (): void => {

    const host =
      this.rendererContainer.nativeElement;

    this.camera.aspect =
      host.clientWidth /
      host.clientHeight;

    this.camera.updateProjectionMatrix();

    this.renderer.setSize(
      host.clientWidth,
      host.clientHeight
    );

  };

  // ====================================================
  // ANIMATION
  // ====================================================

  private animate(): void {

    this.animationFrameId =
      requestAnimationFrame(() =>
        this.animate()
      );

    this.controls.update();

    this.renderer.render(
      this.scene,
      this.camera
    );

  }

  // ====================================================
  // DESTROY
  // ====================================================

  ngOnDestroy(): void {

    cancelAnimationFrame(
      this.animationFrameId
    );

    this.renderer.dispose();

    this.controls.dispose();

    this.renderer.domElement.removeEventListener(
      'mousemove',
      this.onMouseMove
    );

    window.removeEventListener(
      'resize',
      this.onWindowResize
    );

  }

}