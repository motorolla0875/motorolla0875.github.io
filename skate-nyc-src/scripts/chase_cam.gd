extends Camera3D
## Cámara baja y cerca, como una GoPro detrás del skater. Se abre con la velocidad y tiembla al caer.

var target: Node3D
var shake_amt := 0.0
var lines: CPUParticles3D
var t := 0.0

func _ready() -> void:
	fov = 78.0
	near = 0.05
	far = 600.0
	current = true
	# líneas de velocidad
	lines = CPUParticles3D.new()
	lines.amount = 60
	lines.lifetime = 0.35
	lines.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	lines.emission_box_extents = Vector3(5, 3, 1)
	lines.direction = Vector3(0, 0, 1)
	lines.spread = 0.0
	lines.gravity = Vector3.ZERO
	lines.initial_velocity_min = 60.0
	lines.initial_velocity_max = 80.0
	var qm := QuadMesh.new()
	qm.size = Vector2(0.015, 1.4)
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.albedo_color = Color(1, 1, 1, 0.22)
	m.billboard_mode = BaseMaterial3D.BILLBOARD_DISABLED
	qm.material = m
	lines.mesh = qm
	lines.position = Vector3(0, 0, -9)
	lines.rotation_degrees = Vector3(90, 0, 0)
	lines.local_coords = false
	lines.emitting = false
	add_child(lines)

func shake(a: float) -> void:
	shake_amt = max(shake_amt, a)

func _process(delta: float) -> void:
	if target == null: return
	t += delta
	var p: Vector3 = target.global_position
	var spd: float = target.speed if target.running else 0.0
	var k: float = clamp((spd - 14.0) / 22.0, 0.0, 1.0)
	var dead: bool = target.dead
	var air: bool = not target.on_ground
	# posición: atrás, un poco al costado y bajo
	var off := Vector3(0.55, 1.0 + (0.3 if air else 0.0), 2.7 - k * 0.4)
	if not target.running and not dead:
		off = Vector3(2.2, 1.4, 3.6)
	if dead:
		off = Vector3(2.5, 2.4, 6.0)
	var want := p + off
	want.y = max(want.y, 0.6)
	var follow_y: float = 8.0 if air else 14.0
	global_position.x = lerp(global_position.x, want.x, min(1.0, delta * 10.0))
	global_position.z = want.z if not dead else lerp(global_position.z, want.z, delta * 2.0)
	global_position.y = lerp(global_position.y, want.y, min(1.0, delta * follow_y))
	var look := p + Vector3(-0.15, 1.05, -7.0)
	if dead: look = target.model.global_position
	look_at(look, Vector3.UP)
	rotate_object_local(Vector3.FORWARD, target.rotation.z * 1.6)
	# vibración del asfalto + sacudida
	var vib := 0.006 * k
	shake_amt = max(0.0, shake_amt - delta * 1.2)
	var sh := vib + shake_amt * 0.25
	h_offset = sin(t * 47.0) * sh
	v_offset = cos(t * 53.0) * sh
	fov = lerp(fov, 76.0 + k * 22.0 + (6.0 if air else 0.0), delta * 3.0)
	lines.emitting = k > 0.35 and not dead
	lines.amount = 60
