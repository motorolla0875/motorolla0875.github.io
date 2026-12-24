extends Node3D
## Skater armado con piezas (buzo azul, pantalón negro, zapatillas blancas) y animado por código.
## Mira hacia +X (postura "regular"), la tabla va a lo largo de Z.

var board: Node3D
var body: Node3D
var hips: Node3D
var torso: Node3D
var head: Node3D
var legs := []   # [{thigh, shin, foot, foot_target:Vector3}]
var arms := []   # [{shoulder:Node3D, upper, elbow:Node3D, fore}]
var crouch := 0.0      # 0 parado, 1 agachado
var lean := 0.0        # -1..1 inclinación lateral
var air := false
var push_t := -1.0     # >=0 mientras rema con el pie
var feet_free := false # true mientras la tabla gira debajo (trucos)
var t := 0.0

const THIGH := 0.46
const SHIN := 0.46

static func mat(c: Color, rough := 0.85, metal := 0.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rough
	m.metallic = metal
	return m

func _capsule(parent: Node3D, r: float, h: float, m: Material) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var cm := CapsuleMesh.new()
	cm.radius = r
	cm.height = h
	cm.radial_segments = 12
	cm.rings = 4
	mi.mesh = cm
	mi.material_override = m
	parent.add_child(mi)
	return mi

func _box(parent: Node3D, size: Vector3, pos: Vector3, m: Material) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = size
	mi.mesh = bm
	mi.material_override = m
	mi.position = pos
	parent.add_child(mi)
	return mi

func _ready() -> void:
	var hoodie := mat(Color(0.07, 0.22, 0.75), 0.95)
	var pants := mat(Color(0.05, 0.05, 0.06), 0.9)
	var skin := mat(Color(0.55, 0.38, 0.27), 0.7)
	var shoe := mat(Color(0.86, 0.86, 0.85), 0.6)
	var sole := mat(Color(0.1, 0.1, 0.1), 0.8)
	var capm := mat(Color(0.06, 0.06, 0.07), 0.7)
	# ---------------- tabla
	board = Node3D.new()
	board.position = Vector3(0, 0.1, 0)
	add_child(board)
	var deck := mat(Color(0.12, 0.12, 0.13), 0.9)
	var wood := mat(Color(0.75, 0.55, 0.3), 0.7)
	_box(board, Vector3(0.21, 0.025, 0.62), Vector3(0, 0, 0), deck)
	_box(board, Vector3(0.212, 0.012, 0.62), Vector3(0, -0.017, 0), wood)
	for s in [-1, 1]:
		var tail := _box(board, Vector3(0.21, 0.025, 0.16), Vector3(0, 0.03, s * 0.38), deck)
		tail.rotation.x = -s * 0.35
	var truck := mat(Color(0.75, 0.75, 0.78), 0.3, 0.9)
	var wheel := mat(Color(0.95, 0.92, 0.85), 0.5)
	for s in [-1, 1]:
		_box(board, Vector3(0.18, 0.04, 0.05), Vector3(0, -0.045, s * 0.22), truck)
		for x in [-0.1, 0.1]:
			var w := MeshInstance3D.new()
			var cm := CylinderMesh.new()
			cm.top_radius = 0.028
			cm.bottom_radius = 0.028
			cm.height = 0.03
			w.mesh = cm
			w.material_override = wheel
			w.rotation.z = PI * 0.5
			w.position = Vector3(x, -0.07, s * 0.22)
			board.add_child(w)
	# ---------------- cuerpo
	body = Node3D.new()
	add_child(body)
	hips = Node3D.new()
	hips.position = Vector3(0, 0.95, 0)
	body.add_child(hips)
	_capsule(hips, 0.15, 0.36, pants).rotation.x = PI * 0.5
	torso = Node3D.new()
	hips.add_child(torso)
	var chest := _capsule(torso, 0.2, 0.62, hoodie)
	chest.position = Vector3(0, 0.3, 0)
	chest.scale = Vector3(0.85, 1.0, 1.15)
	var pocket := _box(torso, Vector3(0.05, 0.14, 0.28), Vector3(0.17, 0.15, 0), hoodie)
	var neck := _capsule(torso, 0.06, 0.14, skin)
	neck.position = Vector3(0, 0.63, 0)
	head = Node3D.new()
	head.position = Vector3(0, 0.76, 0)
	torso.add_child(head)
	var hs := MeshInstance3D.new()
	var sp := SphereMesh.new()
	sp.radius = 0.12
	sp.height = 0.27
	hs.mesh = sp
	hs.material_override = skin
	head.add_child(hs)
	# gorra hacia atrás
	var cap := MeshInstance3D.new()
	var cs := SphereMesh.new()
	cs.radius = 0.128
	cs.height = 0.15
	cs.is_hemisphere = true
	cap.mesh = cs
	cap.material_override = capm
	cap.position = Vector3(0, 0.035, 0)
	head.add_child(cap)
	_box(head, Vector3(0.12, 0.015, 0.2), Vector3(-0.15, 0.04, 0), capm)
	# capucha
	var hood := _capsule(torso, 0.13, 0.3, hoodie)
	hood.position = Vector3(-0.1, 0.6, 0)
	hood.rotation.z = 0.5
	# brazos
	for s in [-1, 1]:
		var sh := Node3D.new()
		sh.position = Vector3(0, 0.55, s * 0.24)
		torso.add_child(sh)
		var up := _capsule(sh, 0.065, 0.34, hoodie)
		up.position = Vector3(0, -0.15, 0)
		var el := Node3D.new()
		el.position = Vector3(0, -0.3, 0)
		sh.add_child(el)
		var fo := _capsule(el, 0.055, 0.32, hoodie)
		fo.position = Vector3(0, -0.14, 0)
		var hand := MeshInstance3D.new()
		var hsph := SphereMesh.new()
		hsph.radius = 0.05
		hsph.height = 0.1
		hand.mesh = hsph
		hand.material_override = skin
		hand.position = Vector3(0, -0.31, 0)
		el.add_child(hand)
		arms.append({"shoulder": sh, "elbow": el, "side": s})
	# piernas (IK de dos huesos)
	for s in [-1, 1]:
		var th := _capsule(body, 0.085, THIGH + 0.1, pants)
		var shn := _capsule(body, 0.075, SHIN + 0.08, pants)
		var ft := Node3D.new()
		body.add_child(ft)
		_box(ft, Vector3(0.1, 0.07, 0.26), Vector3(0, 0.03, 0), shoe)
		_box(ft, Vector3(0.105, 0.025, 0.27), Vector3(0, -0.012, 0), sole)
		# pies cruzados sobre la tabla, apuntando de costado
		ft.rotation.y = PI * 0.5 * 0.85
		legs.append({"thigh": th, "shin": shn, "foot": ft, "side": s, "target": Vector3(0.02, 0.15, s * 0.2)})

func _place_bone(mi: MeshInstance3D, a: Vector3, b: Vector3) -> void:
	var mid := (a + b) * 0.5
	var dir := (b - a).normalized()
	var up := Vector3.UP
	var basis := Basis()
	basis.y = dir
	basis.x = dir.cross(Vector3.FORWARD if abs(dir.dot(Vector3.FORWARD)) < 0.95 else Vector3.RIGHT).normalized()
	basis.z = basis.x.cross(basis.y).normalized()
	mi.transform = Transform3D(basis, mid)

func _leg_ik(leg: Dictionary, hip: Vector3, foot: Vector3) -> void:
	var d := hip.distance_to(foot)
	d = clamp(d, 0.05, THIGH + SHIN - 0.001)
	var a := acos(clamp((THIGH * THIGH + d * d - SHIN * SHIN) / (2.0 * THIGH * d), -1.0, 1.0))
	var down := (foot - hip).normalized()
	# la rodilla apunta hacia adelante del cuerpo (+X)
	var side_axis := down.cross(Vector3(1, 0, 0)).normalized()
	if side_axis.length() < 0.1: side_axis = Vector3(0, 0, 1)
	var knee := hip + down.rotated(side_axis, -a) * THIGH
	_place_bone(leg.thigh, hip, knee)
	_place_bone(leg.shin, knee, foot)
	leg.foot.position = foot

func animate(delta: float, speed: float) -> void:
	t += delta
	var c := crouch
	var hip_h: float = lerp(0.98, 0.66, c)
	# pequeña oscilación con la velocidad
	hip_h += sin(t * 9.0) * 0.006 * clamp(speed / 20.0, 0, 1)
	hips.position = Vector3(-0.02 - c * 0.06, hip_h, 0)
	hips.rotation = Vector3(lean * 0.25, 0.25, 0)
	torso.rotation = Vector3(lean * 0.2, 0, -0.15 - c * 0.45)
	head.rotation = Vector3(0, -0.9, 0.2 + c * 0.3)   # mira hacia adelante (−Z)
	# brazos: abiertos para el equilibrio, más arriba en el aire
	var lift := 0.9 if air else 0.35 + c * 0.3
	for a in arms:
		var s: int = a.side
		a.shoulder.rotation = Vector3(s * (lift + sin(t * 2.0 + s) * 0.08) + lean * 0.4, 0, -0.2 + s * 0.15)
		a.elbow.rotation = Vector3(0, 0, -0.4 - c * 0.3)
	# piernas
	for leg in legs:
		var s: int = leg.side
		var hip_w: Vector3 = hips.position + Vector3(0, -0.05, s * 0.12)
		var foot: Vector3 = Vector3(0.02, board.position.y + 0.05, s * 0.21) + board.position * Vector3(1, 0, 1)
		if feet_free:
			foot = Vector3(0.05, hip_h - 0.62, s * 0.24)
		if push_t >= 0.0 and s == 1:
			# remada: el pie de atrás empuja contra el piso
			var ph := sin(push_t * PI)
			foot = Vector3(0.18, 0.04 + ph * 0.12, 0.25 + ph * 0.45 - (1.0 - ph) * 0.1)
		_leg_ik(leg, hip_w, foot)
