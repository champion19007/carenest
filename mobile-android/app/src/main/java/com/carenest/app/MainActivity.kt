package com.carenest.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import com.carenest.app.ui.CareNestTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { CareNestTheme { CareNestApp() } }
    }
}

@Composable
fun CareNestApp() {
    Scaffold(modifier = Modifier.fillMaxSize()) { inner ->
        Text("CareNest", modifier = Modifier.padding(inner))
    }
}
