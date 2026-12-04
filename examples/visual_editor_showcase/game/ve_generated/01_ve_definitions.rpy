# Managed by Ren'Py Visual Editor (Showcase)
image bg_rooftop = "images/bg_rooftop.png"
image eileen smile = "images/eileen_smile.png"
image eileen surprised = "images/eileen_surprised.png"
image lucy calm = "images/lucy_calm.png"

define e = Character(
    _("Eileen"),
    image="eileen",
    who_color="#8ab8ff"
)

define eb = Character(
    _("Eileen"),
    kind=bubble,
    retain=True,
    image="eileen",
    who_color="#2a5db0"
)

define l = Character(
    _("Lucy"),
    image="lucy",
    who_color="#f09c82"
)

define n = Character(
    None,
    kind=nvl
)

transform ve_rooftop_enter:
    xpos 0.34
    ypos 1.0
    xanchor 0.5
    yanchor 1.0
    alpha 0.0
    linear 0.45 xpos 0.34 ypos 1.0 alpha 1.0
