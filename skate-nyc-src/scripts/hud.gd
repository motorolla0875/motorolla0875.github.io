extends CanvasLayer
## Interfaz: puntaje, velocidad, nombres de trucos bien grandes, inicio y fin de partida.

var player: Node3D
var score_l: Label
var speed_l: Label
var trick_l: Label
var pts_l: Label
var start_panel: Control
var over_panel: Control
var over_l: Label
var best := 0

func _lbl(size: int, col := Color.WHITE, outline := 10) -> Label:
	var l := Label.new()
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", col)
	l.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.85))
	l.add_theme_constant_override("outline_size", outline)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	return l

func _ready() -> void:
	var root := Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root)
	score_l = _lbl(54)
	score_l.set_anchors_preset(Control.PRESET_CENTER_TOP)
	score_l.position = Vector2(-200, 70)
	score_l.size = Vector2(400, 70)
	root.add_child(score_l)
	speed_l = _lbl(30, Color(1, 1, 1, 0.9), 8)
	speed_l.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	speed_l.position = Vector2(-230, 80)
	speed_l.size = Vector2(200, 50)
	speed_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	root.add_child(speed_l)
	trick_l = _lbl(78, Color(1.0, 0.86, 0.2), 14)
	trick_l.set_anchors_preset(Control.PRESET_CENTER)
	trick_l.position = Vector2(-360, -330)
	trick_l.size = Vector2(720, 110)
	trick_l.modulate.a = 0
	trick_l.pivot_offset = Vector2(360, 55)
	root.add_child(trick_l)
	pts_l = _lbl(46, Color(1, 1, 1), 10)
	pts_l.set_anchors_preset(Control.PRESET_CENTER)
	pts_l.position = Vector2(-300, -235)
	pts_l.size = Vector2(600, 70)
	pts_l.modulate.a = 0
	root.add_child(pts_l)
	# inicio
	start_panel = Control.new()
	start_panel.set_anchors_preset(Control.PRESET_FULL_RECT)
	start_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(start_panel)
	var title := _lbl(110, Color.WHITE, 18)
	title.text = "SKATE\nNYC"
	title.set_anchors_preset(Control.PRESET_CENTER_TOP)
	title.position = Vector2(-300, 170)
	title.size = Vector2(600, 260)
	start_panel.add_child(title)
	var hint := _lbl(34, Color.WHITE, 8)
	hint.text = "Tocá para patinar\n\n← →  cambiar de carril\n↑  saltar   ·   en el aire: deslizá = truco"
	hint.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	hint.position = Vector2(-340, -330)
	hint.size = Vector2(680, 260)
	start_panel.add_child(hint)
	# fin
	over_panel = Control.new()
	over_panel.set_anchors_preset(Control.PRESET_FULL_RECT)
	over_panel.visible = false
	root.add_child(over_panel)
	var dim := ColorRect.new()
	dim.color = Color(0, 0, 0, 0.45)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	dim.mouse_filter = Control.MOUSE_FILTER_IGNORE
	over_panel.add_child(dim)
	over_l = _lbl(48, Color.WHITE, 10)
	over_l.set_anchors_preset(Control.PRESET_CENTER)
	over_l.position = Vector2(-330, -260)
	over_l.size = Vector2(660, 330)
	over_panel.add_child(over_l)
	var again := Button.new()
	again.text = "OTRA VEZ"
	again.add_theme_font_size_override("font_size", 46)
	again.set_anchors_preset(Control.PRESET_CENTER)
	again.position = Vector2(-180, 120)
	again.size = Vector2(360, 110)
	again.pressed.connect(_again)
	over_panel.add_child(again)

func on_start() -> void:
	var tw := create_tween()
	tw.tween_property(start_panel, "modulate:a", 0.0, 0.3)
	tw.tween_callback(func(): start_panel.visible = false)

func update_stats(score: float, speed: float, _dist: float) -> void:
	score_l.text = str(int(score))
	speed_l.text = "%d km/h" % int(speed * 3.6)

func trick_text(name: String, pts: int) -> void:
	trick_l.text = name
	trick_l.modulate.a = 1.0
	trick_l.scale = Vector2(1.6, 1.6)
	var tw := create_tween()
	tw.tween_property(trick_l, "scale", Vector2.ONE, 0.18).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_interval(0.6)
	tw.tween_property(trick_l, "modulate:a", 0.0, 0.35)

func flash_text(txt: String, col: Color) -> void:
	trick_l.add_theme_color_override("font_color", col)
	trick_text(txt, 0)
	await get_tree().create_timer(1.0).timeout
	trick_l.add_theme_color_override("font_color", Color(1.0, 0.86, 0.2))

func land_text(pts: int, combo: int) -> void:
	pts_l.text = "+%d%s" % [pts, ("   COMBO x%d" % combo) if combo > 1 else ""]
	pts_l.modulate.a = 1.0
	var tw := create_tween()
	tw.tween_interval(0.7)
	tw.tween_property(pts_l, "modulate:a", 0.0, 0.4)

func on_crash(why: String, score: int, dist: int) -> void:
	best = max(best, score)
	await get_tree().create_timer(1.1).timeout
	over_l.text = "%s\n\n%d puntos\n%d metros\nRécord: %d" % [why, score, dist, best]
	over_panel.visible = true

func _again() -> void:
	over_panel.visible = false
	start_panel.visible = true
	start_panel.modulate.a = 1.0
	player.reset()
	player.world.reset()
	player.cam.global_position = player.global_position + Vector3(2.2, 1.4, 3.6)

func sfx(_name: String) -> void:
	pass
