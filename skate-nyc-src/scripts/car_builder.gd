extends RefCounted
## Autos, taxis amarillos y colectivos de Nueva York hechos con piezas.

static var _cache := {}

static func _m(key: String, c: Color, rough := 0.35, metal := 0.4, emit := 0.0) -> StandardMaterial3D:
	if _cache.has(key): return _cache[key]
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rough
	m.metallic = metal
	if emit > 0.0:
		m.emission_enabled = true
		m.emission = c
		m.emission_energy_multiplier = emit
	_cache[key] = m
	return m

static func _box(p: Node3D, size: Vector3, pos: Vector3, mat: Material) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = size
	mi.mesh = bm
	mi.material_override = mat
	mi.position = pos
	p.add_child(mi)
	return mi

static func _wheel(p: Node3D, pos: Vector3, r := 0.36) -> void:
	var mi := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = r
	cm.bottom_radius = r
	cm.height = 0.26
	cm.radial_segments = 14
	mi.mesh = cm
	mi.material_override = _m("tire", Color(0.04, 0.04, 0.04), 0.9, 0.0)
	mi.rotation.z = PI * 0.5
	mi.position = pos
	p.add_child(mi)
	var hub := MeshInstance3D.new()
	var hm := CylinderMesh.new()
	hm.top_radius = r * 0.55
	hm.bottom_radius = r * 0.55
	hm.height = 0.28
	hm.radial_segments = 10
	hub.mesh = hm
	hub.material_override = _m("hub", Color(0.7, 0.7, 0.72), 0.3, 0.8)
	hub.rotation.z = PI * 0.5
	hub.position = pos
	p.add_child(hub)

static func build(taxi: bool, rng: RandomNumberGenerator) -> Node3D:
	var car := Node3D.new()
	var body_col: Color = Color(0.98, 0.78, 0.05) if taxi else [Color(0.08, 0.08, 0.09), Color(0.75, 0.76, 0.78), Color(0.55, 0.06, 0.06), Color(0.1, 0.18, 0.36), Color(0.92, 0.92, 0.9), Color(0.2, 0.22, 0.24)][rng.randi() % 6]
	var key := "body_%s" % body_col.to_html()
	var body := _m(key, body_col, 0.25, 0.55)
	var glass := _m("glass", Color(0.08, 0.1, 0.13), 0.05, 0.9)
	var chrome := _m("chrome", Color(0.8, 0.8, 0.82), 0.15, 1.0)
	# carrocería baja
	_box(car, Vector3(1.9, 0.62, 4.5), Vector3(0, 0.62, 0), body)
	# cabina
	_box(car, Vector3(1.66, 0.55, 2.3), Vector3(0, 1.18, 0.15), glass)
	_box(car, Vector3(1.6, 0.06, 2.0), Vector3(0, 1.48, 0.15), body)
	# pilares
	for x in [-0.8, 0.8]:
		for z in [-0.95, 1.25]:
			_box(car, Vector3(0.06, 0.55, 0.08), Vector3(x, 1.18, z), body)
	# paragolpes
	_box(car, Vector3(1.95, 0.22, 0.18), Vector3(0, 0.42, -2.28), chrome)
	_box(car, Vector3(1.95, 0.22, 0.18), Vector3(0, 0.42, 2.28), chrome)
	# luces traseras (rojas) y delanteras
	for x in [-0.72, 0.72]:
		_box(car, Vector3(0.4, 0.14, 0.05), Vector3(x, 0.75, 2.26), _m("tail", Color(0.9, 0.05, 0.03), 0.3, 0.0, 2.5))
		_box(car, Vector3(0.36, 0.14, 0.05), Vector3(x, 0.75, -2.26), _m("head", Color(1.0, 0.97, 0.85), 0.3, 0.0, 1.5))
	for x in [-0.88, 0.88]:
		for z in [-1.45, 1.45]:
			_wheel(car, Vector3(x, 0.36, z))
	if taxi:
		_box(car, Vector3(0.7, 0.22, 0.3), Vector3(0, 1.62, 0.1), _m("taxisign", Color(1.0, 0.95, 0.8), 0.4, 0.0, 1.2))
		_box(car, Vector3(1.92, 0.06, 2.6), Vector3(0, 0.62, 0.2), _m("checker", Color(0.05, 0.05, 0.05), 0.5, 0.0))
	return car

static func build_bus(rng: RandomNumberGenerator) -> Node3D:
	var bus := Node3D.new()
	var white := _m("busw", Color(0.93, 0.93, 0.92), 0.3, 0.3)
	var blue := _m("busb", Color(0.08, 0.32, 0.72), 0.3, 0.3)
	var glass := _m("glass", Color(0.08, 0.1, 0.13), 0.05, 0.9)
	_box(bus, Vector3(2.55, 2.8, 12.0), Vector3(0, 1.75, 0), white)
	_box(bus, Vector3(2.57, 1.0, 11.6), Vector3(0, 2.3, 0), glass)
	_box(bus, Vector3(2.58, 0.25, 12.0), Vector3(0, 1.2, 0), blue)
	_box(bus, Vector3(2.5, 0.12, 11.8), Vector3(0, 3.2, 0), white)
	for x in [-0.95, 0.95]:
		_box(bus, Vector3(0.4, 0.2, 0.05), Vector3(x, 1.0, 6.01), _m("tail", Color(0.9, 0.05, 0.03), 0.3, 0.0, 2.5))
	for x in [-1.15, 1.15]:
		for z in [-4.0, 3.8]:
			_wheel(bus, Vector3(x, 0.5, z), 0.5)
	return bus
