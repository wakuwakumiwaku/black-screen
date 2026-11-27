#Requires AutoHotkey v2.0
#SingleInstance Force

; Black Screen Topmost Helper for Windows
; Double-click to cover the current monitor with a black always-on-top window.
; Exit with Esc, click, or any key.

blackGui := Gui("+AlwaysOnTop -Caption +ToolWindow +E0x20")
blackGui.BackColor := "000000"
blackGui.MarginX := 0
blackGui.MarginY := 0
blackGui.Show("x0 y0 w" A_ScreenWidth " h" A_ScreenHeight)
WinSetAlwaysOnTop(true, blackGui.Hwnd)
WinActivate(blackGui.Hwnd)

Esc::ExitApp
~LButton::ExitApp
~RButton::ExitApp
~MButton::ExitApp
~Space::ExitApp
~Enter::ExitApp
~Backspace::ExitApp
~Tab::ExitApp
~Up::ExitApp
~Down::ExitApp
~Left::ExitApp
~Right::ExitApp
~a::ExitApp
~b::ExitApp
~c::ExitApp
~d::ExitApp
~e::ExitApp
~f::ExitApp
~g::ExitApp
~h::ExitApp
~i::ExitApp
~j::ExitApp
~k::ExitApp
~l::ExitApp
~m::ExitApp
~n::ExitApp
~o::ExitApp
~p::ExitApp
~q::ExitApp
~r::ExitApp
~s::ExitApp
~t::ExitApp
~u::ExitApp
~v::ExitApp
~w::ExitApp
~x::ExitApp
~y::ExitApp
~z::ExitApp
